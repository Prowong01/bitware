"use client";

import type React from "react";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
	BrainCircuit,
	BookOpenCheck,
	BarChartHorizontal,
	ArrowRight,
	Menu,
	X,
	Lightbulb
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeatureCard } from "@/components/ui/feature-card";
import Logo from "@/components/ui/logo";

export default function MedinovaLandingPageV2() {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	return (
		<div className="flex flex-col w-screen max-w-full min-h-screen text-brand-dark overflow-x-hidden">

			<main className="flex-1">
				{/* Hero Section */}
				<div className="flex-row rounded-b-[5vw] bg-gradient-to-b from-brand-light-gray via-brand-teal to-brand-teal">
					<header className="flex-1 w-full p-3">
						<div className="flex bg-white px-10 py-7 rounded-md shadow-sm">
							<div className="flex items-center justify-between sm:w-[85vw] w-full m-auto">
								<div className="flex-shrink-0">
									<Logo variant="dark" />
								</div>

								{/* Desktop Navigation */}
								<nav className="hidden md:flex md:items-center md:gap-8 md:ml-auto">
									<Link
										href="/login"
										className="text-sm md:text-md font-bold text-brand-dark hover:text-brand-dark/60 transition-colors"
										prefetch={false}
									>
										Login
									</Link>
									<Link
										href="/sign-up"
										id="start-learning"
										className="h-10 md:h-11 inline-flex items-center justify-center rounded-full border-2 border-brand-slate-blue px-6 text-sm md:text-md font-bold text-brand-slate-blue bg-transparent hover:bg-brand-slate-blue hover:text-white transition-colors duration-200"
										prefetch={false}
									>
										Start learning
									</Link>
									<Link
										href="https://calendly.com/contact-medinova/30min"
										target="_blank"
										id="book-demo"
										className="h-10 md:h-11 inline-flex items-center justify-center rounded-full bg-brand-slate-blue px-8 text-sm md:text-md font-bold text-white shadow-md hover:shadow-lg transition-all duration-200"
										prefetch={false}
									>
										Book demo
									</Link>
								</nav>

								{/* Mobile Menu Button */}
								<button
									onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
									className="md:hidden p-2 flex-shrink-0"
									aria-label="Toggle menu"
								>
									{mobileMenuOpen ? (
										<X className="w-5 h-5 md:w-6 md:h-6 text-brand-dark" />
									) : (
										<Menu className="w-5 h-5 md:w-6 md:h-6 text-brand-dark" />
									)}
								</button>
							</div>
						</div>
					</header>

					{/* Mobile Navigation Menu */}
					{mobileMenuOpen && (
						<div className="md:hidden w-full p-1">
							<nav className="bg-white border-b border-gray-200 px-6 py-4 rounded-md space-y-3">
								{/*
								<Link
									href="/login"
									className="block text-md font-bold text-brand-dark hover:text-brand-dark/60 transition-colors py-2"
									prefetch={false}
									onClick={() => setMobileMenuOpen(false)}
								>
									Login
								</Link>
								<Link
									href="/sign-up"
									className="block w-full h-11 flex items-center justify-center rounded-full border-2 border-brand-slate-blue text-md font-bold text-brand-slate-blue bg-transparent hover:bg-brand-slate-blue hover:text-white transition-colors duration-200"
									prefetch={false}
									onClick={() => setMobileMenuOpen(false)}
								>
									Start learning
								</Link>
								*/}
								<Link
									href="https://calendly.com/contact-medinova/30min"
									target="_blank"
									className="block w-full h-11 flex items-center justify-center rounded-full bg-brand-slate-blue text-md font-bold text-white shadow-md hover:shadow-lg transition-all duration-200"
									prefetch={false}
									onClick={() => setMobileMenuOpen(false)}
								>
									Book demo
								</Link>
							</nav>
						</div>
					)}

					<section className="w-full pt-10 md:pt-20 lg:pt-30">
						<div className="mx-auto max-w-screen-xl px-6 md:px-10">
							<div className="items-center">
								<div className="space-y-10 text-center">
									<div className="flex flex-col w-full items-center space-y-2">
										{/**/}
										<div className="px-3 py-1 m-auto rounded-lg w-fit text-sm tracking-tight bg-[radial-gradient(circle_at_20%_80%,rgba(79,109,122,0.25),transparent_60%),radial-gradient(circle_at_80%_20%,rgba(79,109,122,0.18),transparent_55%),linear-gradient(180deg,#4F6D7A,#4F6D7A)] text-white shadow-md">
											<Lightbulb className="w-5 h-5 inline-block mr-2 stroke-4" />
											<p className="font-light">AI is already teaching healthcare students.</p>
											<p className="font-bold">No one is supervising it.</p>
										</div>
									</div>

									<h1 className="text-5xl font-light tracking-tight sm:text-5xl md:text-7xl text-brand-dark text-shadow-lg">
										The oversight layer for{" "}
										<span className="text-brand-slate-blue font-medium">medical education AI</span>.
									</h1>
									<p className="md:text-xl">
										Scaling medical education AI without compromising accuracy, pedagogy, or trust.
									</p>
									{/*<p className="max-w-[600px] font-[200] text-brand-slate-blue md:text-xl">
									Empowering medical education with accessible and scalable AI tools.
								</p>
								<p className="max-w-[600px] font-[200] text-brand-slate-blue md:text-xl">
									The first ethically integrated AI-powered all-in-one solution for fully immersive clinical simulation built on proven pedagogy.
								</p>
								<p className="max-w-[600px] text-brand-slate-blue md:text-xl">
									Leverage AI in your medical education today.
								</p>*/}
									<div className="flex justify-center items-center gap-4">
										<Link
											id="book-demo"
											target="_blank"
											href="https://calendly.com/contact-medinova/30min"
											className="inline-flex h-14 items-center justify-center rounded-full border-2 border-brand-slate-blue bg-brand-slate-blue/10 px-8 text-lg font-semibold text-foreground hover:shadow-lg transition-transform transition-shadow hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
											prefetch={false}
										>
											<span>Book a demo</span>
											<ArrowRight className="w-4 h-4 ml-3" />
										</Link>

										<Link
											id="start-learning"
											href="/sign-up"
											className="hidden sm:inline-flex h-14 items-center justify-center rounded-full bg-brand-teal px-8 text-lg font-semibold text-brand-slate-blue hover:shadow-lg transition-colors transition-transform transition-shadow hover:scale-105 hover:bg-brand-slate-blue hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
											prefetch={false}
										>
											<span>Start learning</span>
											<ArrowRight className="w-4 h-4 ml-3" />
										</Link>
									</div>
								</div>
							</div>
						</div>
						<div className="flex flex-row justify-center items-center mx-auto px-4 md:px-6 text-brand-gray py-20">
							{/*<p className="font-[600] text-center">
								Trusted by medical education institutions globally
							</p>*/}
						</div>
					</section>
				</div>

				{/* Institutions Section */}
				<section className="w-full py-20 bg-brand-light-gray">
					<div className="container px-4 md:px-6 mx-auto">
						<div className="flex flex-col mx-auto text-center mb-12 space-y-20 pb-0 mb-0">
							<h2 className="text-3xl font-light tracking-tight sm:text-4xl text-brand-dark">
								Solving key challenges in unverified medical education AI
							</h2>

							<div className="flex-col space-y-20">
								{/* Section for Educators */}
								<div className="space-y-6">
									<h3 className="font-bold text-2xl">
										Empowering educators with trustworthy AI tools
									</h3>
									<p className="text-lg text-gray-700 max-w-4xl mx-auto">
										Provide safe, accurate, and curriculum-aligned AI simulations while maintaining full oversight and addressing inaccuracies, ethical risks, and lack of AI literacy.
									</p>

									<div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
										<FeatureCard
											icon={<BrainCircuit className="w-8 h-8 text-brand-slate-blue" />}
											title="Verified AI-assisted content generation"
											description="Rapidly create high-fidelity, evidence-based clinical scenarios with built-in verification and educator quality control to prevent hallucinations and bias."
											subFeatures={[
												{ text: "Custom scenario authoring", color: "bg-brand-slate-blue" },
												{ text: "Guideline-aligned prescribing cases", color: "bg-brand-slate-blue" },
												{ text: "Editable documentation templates", color: "bg-brand-slate-blue" },
											]}
										/>

										<FeatureCard
											icon={<BookOpenCheck className="w-8 h-8 text-brand-slate-blue" />}
											title="Curriculum integrated multi-domain teaching"
											description="Design holistic simulations that cover clinical reasoning, communication, and prioritization, all in one verified platform tailored to your teaching objectives."
											subFeatures={[
												{ text: "Interprofessional communication", color: "bg-brand-slate-blue" },
												{ text: "Time-sensitive task management", color: "bg-brand-slate-blue" },
												{ text: "Ethical decision-making modules", color: "bg-brand-slate-blue" },
											]}
										/>

										<FeatureCard
											icon={<BarChartHorizontal className="w-8 h-8 text-brand-slate-blue" />}
											title="Insightful learner analytics"
											description="Track cohort and individual progress with objective, actionable insights to identify knowledge gaps and improve teaching effectiveness."
											subFeatures={[
												{ text: "Class performance dashboards", color: "bg-brand-slate-blue" },
												{ text: "Competency gap analysis", color: "bg-brand-slate-blue" },
												{ text: "Longitudinal progress tracking", color: "bg-brand-slate-blue" },
											]}
										/>
									</div>
								</div>

								{/* Section for Students/Learners */}
								<div className="space-y-6">
									<h3 className="font-bold text-2xl">
										Equipping learners with safe, high-fidelity clinical simulations
									</h3>
									<p className="text-lg text-gray-700 max-w-4xl mx-auto">
										Practice real-world decision-making in a verified environment that builds critical thinking, confidence, and competence without the risks of unverified AI tools.
									</p>

									<div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
										<FeatureCard
											icon={<BrainCircuit className="w-8 h-8 text-brand-slate-blue" />}
											title="Accurate scenario practice"
											description="Engage with clinically verified cases that mirror real patient encounters, ensuring reliable learning without misinformation."
											subFeatures={[
												{ text: "Realistic prescribing challenges", color: "bg-brand-slate-blue" },
												{ text: "Authentic documentation exercises", color: "bg-brand-slate-blue" },
												{ text: "Evidence-based differentials", color: "bg-brand-slate-blue" },
											]}
										/>

										<FeatureCard
											icon={<BookOpenCheck className="w-8 h-8 text-brand-slate-blue" />}
											title="Comprehensive skill development"
											description="Train across multiple domains in integrated simulations that reflect the complexity of actual clinical practice."
											subFeatures={[
												{ text: "Patient communication practice", color: "bg-brand-slate-blue" },
												{ text: "Prioritization under pressure", color: "bg-brand-slate-blue" },
												{ text: "Team-based decision making", color: "bg-brand-slate-blue" },
											]}
										/>

										<FeatureCard
											icon={<BarChartHorizontal className="w-8 h-8 text-brand-slate-blue" />}
											title="Personalized performance feedback"
											description="Get immediate, detailed, and objective feedback to strengthen weaknesses and track your growth over time."
											subFeatures={[
												{ text: "Self-confidence monitoring", color: "bg-brand-slate-blue" },
												{ text: "Domain-specific assessments", color: "bg-brand-slate-blue" },
												{ text: "Remediation recommendations", color: "bg-brand-slate-blue" },
											]}
										/>
									</div>
								</div>
							</div>
						</div>
					</div>
				</section>

				{/* Features Section 
				<section className="w-full py-16 md:py-24 bg-brand-light-gray">
					<div className="container px-4 md:px-6 mx-auto">
						<div className="mx-auto max-w-5xl text-center mb-12">
							<h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-brand-dark">
								Features for your learning
							</h2>
						</div>
						<div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">

						</div>
					</div>
				</section>
				*/}

				{/* Final CTA Section */}
				<section className="w-full px-3 md:px-10 py-10 bg-brand-light-gray">
					<div className="mx-auto max-w-screen-xl p-8 md:p-10 text-center bg-brand-teal rounded-[50px]">
						<h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl text-brand-dark">
							Use safe AI in medical education now.
						</h2>
						<p className="mt-4 max-w-2xl mx-auto text-brand-slate-blue md:text-xl"></p>
						<div className="mt-8">
							<div className="flex items-center justify-center gap-4">
								<Link
									id="book-demo"
									target="_blank"
									href="https://calendly.com/contact-medinova/30min"
									className="inline-flex h-14 items-center justify-center rounded-full bg-brand-slate-blue px-8 text-lg font-semibold text-white hover:shadow-lg transition-transform transition-shadow hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
									prefetch={false}
								>
									<span>Book a demo</span>
									<ArrowRight className="w-4 h-4 ml-3" />
								</Link>

								<Link
									id="start-learning"
									href="/sign-up"
									className="hidden sm:inline-flex h-14 items-center justify-center rounded-full bg-brand-teal px-8 text-lg font-semibold text-brand-slate-blue hover:shadow-lg transition-colors transition-transform transition-shadow hover:scale-105 hover:bg-brand-slate-blue hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
									prefetch={false}
								>
									<span>Start learning</span>
									<ArrowRight className="w-4 h-4 ml-3" />
								</Link>
							</div>
						</div>
					</div>
				</section>
			</main>

			<footer className="p-3">
				<div className="bg-[radial-gradient(circle_at_20%_80%,rgba(79,109,122,0.25),transparent_60%),radial-gradient(circle_at_80%_20%,rgba(79,109,122,0.18),transparent_55%),linear-gradient(180deg,#1F2937,#1F2937)] text-brand-teal rounded-md flex flex-col sm:flex-row sm:px-[15%] px-10 gap-5 py-10 justify-center">
					<div className="flex flex-col flex-1 justify-start">
						<div className="w-fit">
							<Logo variant="light" />
						</div>
						<p className="font-[600]">The AI of medical education.&nbsp;</p>
					</div>
					<div className="flex flex-row flex-1 text-sm">
						<div className="flex flex-col flex-1 justify-end items-start">
							{/*<p className="font-[400]">
								Institutions
							</p>
							<p className="font-[400]">
								Educators
							</p>
							<p className="font-[400]">
								Learners
							</p>*/}
						</div>
						<div className="flex flex-col flex-1 justify-end items-end">
							{/*<p className="font-[400]">
								Terms of service
							</p>
							<p className="font-[400]">
								Privacy policy
							</p>*/}
							<p className="font-[200]">
								medinova &copy; {new Date().getFullYear()}
							</p>
						</div>
					</div>
				</div>
			</footer>
		</div>
	);
}
