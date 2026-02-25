"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";

// Manual zodResolver since @hookform/resolvers/zod import has issues
const zodResolver = (schema: z.ZodSchema) => (data: any) => {
  try {
    const result = schema.safeParse(data);
    if (result.success) {
      return { values: result.data, errors: {} };
    }
    const errors: Record<string, { type: string; message: string }> = {};
    result.error.errors.forEach((error) => {
      const path = error.path.join(".");
      errors[path] = {
        type: error.code,
        message: error.message,
      };
    });
    return { values: {}, errors };
  } catch (error) {
    return {
      values: {},
      errors: {
        root: {
          type: "manual",
          message: "Validation error",
        },
      },
    };
  }
};

// Register GSAP plugin
if (typeof window !== "undefined") {
  gsap.registerPlugin(Draggable);
}

type LayoutMode = "random" | "stacked" | "grid";

// Zod schema for form validation
const formSchema = z.object({
  input1: z.string().min(1, "Input 1 is required"),
  input2: z.string().min(1, "Input 2 is required"),
  input3: z.string().min(1, "Input 3 is required"),
  input4: z.string().min(1, "Input 4 is required"),
  input5: z.string().min(1, "Input 5 is required"),
});

type FormData = z.infer<typeof formSchema>;

interface InputData {
  id: number;
  name: keyof FormData;
  label: string;
  placeholder: string;
}

const INPUTS: InputData[] = [
  { id: 1, name: "input1", label: "Text Input 1", placeholder: "First input..." },
  { id: 2, name: "input2", label: "Text Input 2", placeholder: "Second input..." },
  { id: 3, name: "input3", label: "Text Input 3", placeholder: "Third input..." },
  { id: 4, name: "input4", label: "Text Input 4", placeholder: "Fourth input..." },
  { id: 5, name: "input5", label: "Text Input 5", placeholder: "Fifth input..." },
];

interface InputComponentProps {
  data: InputData;
  layoutMode: LayoutMode;
  index: number;
  register: any;
  error?: string;
}

function InputComponent({ data, layoutMode, index, register, error }: InputComponentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const draggableInstance = useRef<Draggable | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!containerRef.current || !shadowRef.current) return;

    let x = 0;
    let y = 0;

    if (layoutMode === "random") {
      // Calculate random position
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // Use consistent seed based on index for reproducible randomness
      const seed = index * 123.456;
      const randomX = ((seed * 9301 + 49297) % 233280) / 233280;
      const randomY = ((seed * 9307 + 49299) % 233281) / 233281;

      x = randomX * (viewportWidth - 400) + 200;
      y = randomY * (viewportHeight - 300) + 150;
    } else if (layoutMode === "stacked") {
      // Center of screen, stacked vertically with overlap
      x = window.innerWidth / 2;
      y = window.innerHeight / 2 - 100 + index * 40;
    } else if (layoutMode === "grid") {
      // Grid layout (2 columns)
      const col = index % 2;
      const row = Math.floor(index / 2);
      x = window.innerWidth / 2 + (col === 0 ? -200 : 200);
      y = window.innerHeight / 2 - 150 + row * 120;
    }

    // Animate to position
    gsap.to(containerRef.current, {
      x,
      y,
      xPercent: -50,
      yPercent: -50,
      duration: 0.8,
      ease: "power3.out",
    });

    // Set shadow position and hide it
    gsap.set(shadowRef.current, {
      x,
      y,
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
    });

    // Clean up any existing draggable instance
    if (draggableInstance.current) {
      draggableInstance.current.kill();
      draggableInstance.current = null;
    }

    // Enable dragging only in random mode
    if (layoutMode === "random") {
      const draggables = Draggable.create(containerRef.current, {
        type: "x,y",
        bounds: document.body,
        onDragStart: function () {
          // Blur input when starting to drag
          if (inputRef.current && document.activeElement === inputRef.current) {
            inputRef.current.blur();
          }
        },
        onDrag: function () {
          // Update shadow position during drag
          if (shadowRef.current && gsap.getProperty(shadowRef.current, "opacity") === 0) {
            const elem = this.target as HTMLElement;
            gsap.set(shadowRef.current, {
              x: gsap.getProperty(elem, "x"),
              y: gsap.getProperty(elem, "y"),
              xPercent: -50,
              yPercent: -50,
            });
          }
        },
      });

      if (draggables && draggables.length > 0) {
        draggableInstance.current = draggables[0];
      }
    }

    return () => {
      if (draggableInstance.current) {
        draggableInstance.current.kill();
        draggableInstance.current = null;
      }
    };
  }, [layoutMode, index]);

  const handleFocus = () => {
    if (isFocused || !containerRef.current || !shadowRef.current) return;

    setIsFocused(true);

    // Disable dragging during focus
    if (draggableInstance.current) {
      draggableInstance.current.disable();
    }

    // Get current position of container
    const currentX = gsap.getProperty(containerRef.current, "x") as number;
    const currentY = gsap.getProperty(containerRef.current, "y") as number;

    // Position shadow at current location
    gsap.set(shadowRef.current, {
      x: currentX,
      y: currentY,
      xPercent: -50,
      yPercent: -50,
    });

    // Fade in the shadow imprint
    gsap.to(shadowRef.current, {
      opacity: 1,
      duration: 0.5,
      ease: "power2.out",
    });

    // Animate to center with scale
    gsap.to(containerRef.current, {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      xPercent: -50,
      yPercent: -50,
      scale: 1.5,
      duration: 0.8,
      ease: "power3.out",
    });
  };

  const handleBlur = () => {
    if (!isFocused || !containerRef.current || !shadowRef.current) return;

    setIsFocused(false);

    // Get shadow position to return to
    const shadowX = gsap.getProperty(shadowRef.current, "x") as number;
    const shadowY = gsap.getProperty(shadowRef.current, "y") as number;

    // Animate back to shadow position
    gsap.to(containerRef.current, {
      x: shadowX,
      y: shadowY,
      xPercent: -50,
      yPercent: -50,
      scale: 1,
      duration: 0.8,
      ease: "power3.out",
      onComplete: () => {
        // Re-enable dragging after animation
        if (draggableInstance.current && layoutMode === "random") {
          draggableInstance.current.enable();
        }
      },
    });

    // Fade out the shadow imprint
    gsap.to(shadowRef.current, {
      opacity: 0,
      duration: 0.5,
      ease: "power2.in",
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    // Prevent dragging when clicking on the input itself
    if (e.target === inputRef.current) {
      e.stopPropagation();
    }
  };

  return (
    <>
      {/* Shadow/Imprint */}
      <div
        ref={shadowRef}
        className="absolute pointer-events-none z-0"
        style={{ transformOrigin: "center center" }}
      >
        <div className="flex flex-col gap-2">
          <div className="h-[20px]" />
          <div className="w-64 h-[52px] rounded-lg bg-black/60 shadow-[inset_0_2px_20px_rgba(0,0,0,0.8)]" />
        </div>
      </div>

      {/* Input container */}
      <div
        ref={containerRef}
        className="absolute z-10"
        style={{
          transformOrigin: "center center",
          cursor: layoutMode === "random" ? "move" : "default"
        }}
        onMouseDown={handleMouseDown}
      >
        <div className="flex flex-col gap-2">
          <label
            htmlFor={`text-input-${data.id}`}
            className="text-white text-sm font-medium px-1 select-none"
          >
            {data.label}
          </label>
          <input
            {...register(data.name)}
            ref={(e) => {
              register(data.name).ref(e);
              inputRef.current = e;
            }}
            id={`text-input-${data.id}`}
            type="text"
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={data.placeholder}
            className={`px-4 py-3 rounded-lg bg-white/10 backdrop-blur-sm border ${
              error ? "border-red-500" : "border-white/20"
            } text-white placeholder:text-white/50 focus:outline-none focus:ring-2 ${
              error ? "focus:ring-red-500" : "focus:ring-purple-500"
            } focus:border-transparent w-64 transition-colors cursor-text`}
          />
          {error && (
            <span className="text-red-400 text-xs px-1">{error}</span>
          )}
        </div>
      </div>
    </>
  );
}

export default function InputTestPage() {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("random");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<string>("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setSubmitStatus("Submitting...");

    try {
      // Fake API endpoint - you can observe this in the network tab
      const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "Form Submission",
          formData: data,
          timestamp: new Date().toISOString(),
        }),
      });

      const result = await response.json();
      console.log("API Response:", result);
      setSubmitStatus(`✓ Success! Response ID: ${result.id}`);

      // Reset status after 3 seconds
      setTimeout(() => setSubmitStatus(""), 3000);
    } catch (error) {
      console.error("Submission error:", error);
      setSubmitStatus("✗ Error submitting form");
      setTimeout(() => setSubmitStatus(""), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.1),transparent_50%)]" />

      {/* Controls */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20 flex gap-3 bg-black/30 backdrop-blur-md px-6 py-3 rounded-full">
        <button
          type="button"
          onClick={() => setLayoutMode("random")}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            layoutMode === "random"
              ? "bg-purple-600 text-white"
              : "bg-white/10 text-white/70 hover:bg-white/20"
          }`}
        >
          Random
        </button>
        <button
          type="button"
          onClick={() => setLayoutMode("stacked")}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            layoutMode === "stacked"
              ? "bg-purple-600 text-white"
              : "bg-white/10 text-white/70 hover:bg-white/20"
          }`}
        >
          Stacked
        </button>
        <button
          type="button"
          onClick={() => setLayoutMode("grid")}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            layoutMode === "grid"
              ? "bg-purple-600 text-white"
              : "bg-white/10 text-white/70 hover:bg-white/20"
          }`}
        >
          Grid
        </button>
      </div>

      {/* Render all inputs */}
      {INPUTS.map((input, index) => (
        <InputComponent
          key={input.id}
          data={input}
          layoutMode={layoutMode}
          index={index}
          register={register}
          error={errors[input.name]?.message}
        />
      ))}

      {/* Submit Button */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-8 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium shadow-lg"
        >
          {isSubmitting ? "Submitting..." : "Submit Form"}
        </button>
        {submitStatus && (
          <p className="text-center text-white text-sm mt-2 bg-black/50 px-4 py-2 rounded-lg">
            {submitStatus}
          </p>
        )}
      </div>

      {/* Instructions */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center z-20">
        <p className="text-white/70 text-sm">
          {layoutMode === "random"
            ? "Drag inputs around • Click to focus and center • Fill all fields and submit"
            : "Click inputs to focus and center • Fill all fields and submit"}
        </p>
        <p className="text-white/50 text-xs mt-1">
          Check Network tab to see API request
        </p>
      </div>

      {/* Navigation link */}
      <div className="absolute top-8 left-8 z-20">
        <a
          href="/"
          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors backdrop-blur-sm text-sm"
        >
          ← Back to Home
        </a>
      </div>
    </form>
  );
}
