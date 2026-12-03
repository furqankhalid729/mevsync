"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, CustomEase, useGSAP);
CustomEase.create("nk", ".18,1,.32,1");
gsap.defaults({ ease: "nk", duration: 0.72 });

export const REVEAL_START = "top 85%";

export { gsap, ScrollTrigger, SplitText, Flip, CustomEase, useGSAP };
