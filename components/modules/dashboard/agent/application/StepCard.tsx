"use client";
import * as React from "react";

interface StepCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function StepCard({ title, children, className }: StepCardProps) {
  return (
    <section className={className}>
      <header>
        <h2>{title}</h2>
      </header>
      <div>{children}</div>
    </section>
  );
}
