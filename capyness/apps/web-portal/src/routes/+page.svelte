<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '$lib/components/Button.svelte';
	import Turnstile from '$lib/components/Turnstile.svelte';
	import { fadeInOnView } from '$lib/utils';
	import { onMount } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';
	import { fly, slide } from 'svelte/transition';
	import { page } from '$app/state';
	import type { TherapistModel } from '@db/models/therapist-model.js';
	import type { TestimonialModel } from '@db/models/testimonial-model.js';
	import { goto } from '$app/navigation';
	import { uuid } from 'drizzle-orm/gel-core';

	// Variables and Data
	let { data } = $props();

	const formatter = new Intl.NumberFormat('en-US');

	let therapistScroller: Element;
	let therapistScrollerTranslateX = $state(0);
	let isTransitioning = $state(false);
	let therapistsList: TherapistModel[] = [
		data.therapists[data.therapists.length - 1],
		...data.therapists,
		data.therapists[0]
	];
	let currentTherapistIndex = $state(1);
	let bannerVisible = $state(false);
	let serviceVisible = $state(false);
	let sessionWithPackages = data.sessionTypesWithPackages;
	let sessionTypesDropdown = data.sessionTypesDropdown;
	let isFormSubmitted = $state(false);
	let turnstileToken = $state('');
	let formError = $state('');
	let faqItems = $state([
		{
			question: 'What is Psychotherapy?',
			answer:
				'Psychotherapy, also known as talk therapy, is a process that helps individuals explore their thoughts, emotions, and behaviors in a safe and supportive space. A therapist provides guidance using evidence-based techniques to help clients manage challenges such as stress, anxiety, depression, relationship issues, trauma, and more. The goal is to improve mental well-being, develop healthier coping strategies, and enhance overall quality of life.',
			isExpanded: false
		},
		{
			question: 'When should I consider psychotherapy?',
			answer:
				"You might benefit from therapy if you're experiencing:<br/><br/><ul><li>Persistent feelings of stress, sadness, or anxiety</li><li>Difficulty managing emotions or relationships</li><li>Struggles with self-esteem or self-doubt</li><li>Major life changes such as career transitions, loss, or breakups</li><li>Work-related stress or burnout</li><li>Repetitive negative thoughts or behavioral patterns</li><li>A desire for personal growth and self-discovery</li></ul><br/>Seeking therapy doesn't mean something is wrong with you—it's a proactive step toward better mental well-being!",
			isExpanded: false
		},
		{
			question: 'How do I know if therapy is right for me?',
			answer:
				"If you're feeling stuck, overwhelmed, or unsure about how to navigate certain aspects of life, therapy can provide a fresh perspective and practical tools to help. Even if you're not experiencing a crisis, therapy is valuable for personal growth and building resilience.",
			isExpanded: false
		},
		{
			question: 'What can I expect in my first session?',
			answer:
				"The first session is about getting to know you—your concerns, goals, and background. We'll discuss what brought you to therapy, what you hope to achieve, and how we can work together in a way that suits your needs. There's no pressure; it's a judgment-free space where you can share at your own pace.",
			isExpanded: false
		},
		{
			question: 'How long does therapy take?',
			answer:
				'Therapy is different for everyone. Some clients feel better after just a few sessions, while others may benefit from long-term support. The frequency and duration depend on your goals and progress, which we can discuss together.',
			isExpanded: false
		},
		{
			question: 'What types of therapy do you offer?',
			answer:
				'We use an integrated approach, drawing from different techniques such as:<br/><br/><ul><li>Cognitive Behavioral Therapy (CBT) - Helps identify and reframe negative thinking patterns.</li><li>Mindfulness-Based Therapy - Encourages self-awareness and emotional regulation.</li><li>Person-Centered Therapy - Provides a supportive space to explore your emotions.</li><li>Trauma-Informed Therapy - Supports healing from past experiences.</li><li>And more, depending on your needs!</li></ul>',
			isExpanded: false
		},
		{
			question: 'Can therapy help with work stress and burnout?',
			answer:
				'Yes! Workplace stress and burnout are common, and therapy can help you set boundaries, manage stress, and develop healthier coping strategies.',
			isExpanded: false
		},
		{
			question: 'Is therapy confidential?',
			answer:
				'Yes, everything discussed in therapy is strictly confidential, with a few legal exceptions (e.g., risk of harm to yourself or others). We prioritize your privacy and comfort at all times.',
			isExpanded: false
		},
		{
			question: 'Do I need to have a mental illness to see a psychologist?',
			answer:
				"Not at all! Therapy isn't just for mental illness—it's for anyone who wants to better understand themselves, improve relationships, manage stress, or navigate life changes.",
			isExpanded: false
		}
	]);

	const services = [
		{
			imageURL: '/images/psychotherapy-icon.svg',
			title: 'Psychotherapy',
			description: 'for personal growth',
			items: ['Individual Therapy', 'Couples Therapy', 'Child & Adolescent Therapy']
		},
		{
			imageURL: '/images/assessments-and-diagnosis-icon.svg',
			title: 'Assessments & Diagnosis',
			description: 'for deeper understanding',
			items: ['Psychological Assessments', 'Mental Health Screening']
		},
		{
			imageURL: '/images/workshops-and-community-icon.svg',
			title: 'Workshops & Community',
			description: 'for learning & connection',
			items: ['Mental Health Workshops', 'Mental Health Talk & Events']
		},
		{
			imageURL: '/images/corporate-training-icon.svg',
			title: 'Corporate Training',
			description: 'for a healthier workplace',
			items: ['Communication and Leadership', 'Team Building', 'Employee Wellness Festivals']
		}
	];

	const sessions = new Tween(0, {
		duration: 1500, // 1.5 seconds
		easing: cubicOut
	});

	const workshops = new Tween(0, {
		duration: 1500, // 1.5 seconds
		easing: cubicOut
	});

	const individuals = new Tween(0, {
		duration: 1500, // 1.5 seconds
		easing: cubicOut
	});

	const awareness = new Tween(0, {
		duration: 1500, // 1.5 seconds
		easing: cubicOut
	});

	// Functions
	const handleScroll = (id: string) => {
		const relativeTop = document.getElementById(id)!.getBoundingClientRect().top;
		const offsetTop = relativeTop + window.scrollY; // Get the absolute position

		setTimeout(() => {
			window.scrollTo({
				top: offsetTop - 150
			});
		}, 0);
	};

	const handleSubmit = () => {
		formError = '';
		if (!turnstileToken) {
			formError = 'Please complete the captcha verification';
			return ({ cancel }: { cancel: () => void }) => cancel();
		}
		return async ({ result }: { result: any }) => {
			if (result.type === 'failure') {
				formError = result.data?.error || 'An error occurred. Please try again.';
			} else {
				isFormSubmitted = true;
			}
		};
	};

	const nextTherapists = () => {
		if (isTransitioning) return; // Prevent further actions during transition
		therapistScrollerTranslateX -= therapistScroller.clientWidth;
		currentTherapistIndex += 1;

		if (currentTherapistIndex == therapistsList.length - 1) {
			isTransitioning = true;
			setTimeout(() => {
				currentTherapistIndex = 1;
				resetTherapistScroller();
			}, 500);
		}
	};

	const previousTherapists = () => {
		if (isTransitioning) return; // Prevent further actions during transition
		therapistScrollerTranslateX += therapistScroller.clientWidth;
		currentTherapistIndex -= 1;

		if (currentTherapistIndex == 0) {
			isTransitioning = true;
			setTimeout(() => {
				currentTherapistIndex = therapistsList.length - 2;
				resetTherapistScroller();
			}, 500);
		}
	};

	const resetTherapistScroller = () => {
		therapistScrollerTranslateX = -(therapistScroller.clientWidth * currentTherapistIndex);
		therapistScroller.classList.remove('transition-transform', 'duration-500', 'ease-in-out');
		setTimeout(() => {
			isTransitioning = false;
			therapistScroller.classList.add('transition-transform', 'duration-500', 'ease-in-out');
		}, 10);
	};

	// Effects
	$effect(() => {
		if (page.url.searchParams.get('scrollTo')) {
			handleScroll(page.url.searchParams.get('scrollTo')!);
		}
	});

	const whatsappUrl = "https://wa.me/60175831120";

	const allPackages = sessionWithPackages
	.flatMap(session =>
		session.packages
			.map(pkg => ({
				...pkg,
				sessionId: session.id,
				sessionName: session.name,
				isOnline: session.isOnline,
				isInPerson: session.isInPerson
			}))
	);
	const hasFeatured = allPackages.some(p => p.isFeatured);
	const allFeaturedPackages = hasFeatured ? allPackages.filter(p => p.isFeatured) : allPackages;

	// Find the most popular package
	const mostPopularPackage = allPackages.find(p => p.isMostPopular);
	const mostPopularSessionId = mostPopularPackage?.sessionId;
	const mostPopularSessionName = mostPopularPackage?.sessionName;
	const freeSession = allPackages.find(p => Number(p?.price ?? 0) <= 0);

	// Find firstTrial and oneSession within the most popular session type (for left card content)
	const firstTrial = mostPopularSessionId
		? allPackages.find(p => p.isFirstTrial && p.sessionId === mostPopularSessionId)
		: null;
	const oneSession = mostPopularSessionId
		? allPackages.find(p => p.isSingleSession && p.sessionId === mostPopularSessionId)
		: null;

	const individualPackages = allFeaturedPackages.sort((a, b) => a.price - b.price);

	function handleBooking() {
		goto('/booking');
	}

	let testimonials: TestimonialModel[] = [
		{ id: 1, name: "Felita", title: "Testimony #1", text: "I had few sessions with Ms.Hui Tzi now and I really loved how kind and understanding is the psychologist. I had experience in the past where in other clinic, I treated like something is wrong with me and made me uncomfortable but here, I feel like talking to a casual friend. I felt very welcomed and felt valid to work on my struggles. Thank you!", stars: 5 },
		{ id: 2, name: "Jen", title: "Testimony #2", text: "一开始只是尝试，没想到真的很适合我。这位治疗师, Ms.Clara 的方式非常现代化，没有那种传统的拖拖拉拉，也没有模糊不清的对话。我有什么问题都会直接告诉她，然后她会用一种很清晰、系统的方法引导我去面对、去解决。这对我来说是全新的体验——有结构、有方向，而且真的在进步。如果你也在找一种更现代、更高效的心理支持方式，我真的很推荐。", stars: 5 },
		{ id: 3, name: "Chris", title: "Testimony #3", text: "I've had sessions with Ms. Mavis at Capyness Psychology, and I'm truly grateful for the support she has given me. She has a very calm and understanding way of listening, and I always felt safe to share what I was going through. Mavis helped me look at things from a different perspective and guided me step by step to manage my thoughts and emotions better.", stars: 5 },
		{ id: 4, name: "Layaan Abdul Razzaq", title: "Testimony #4", text: "Hui Tzi did an amazing job running the workshop on overthinking and anxious thoughts. She created a safe space where everyone felt comfortable sharing their thoughts. Throughout the workshop, her interactions and thoughtful questions helped guide me gain a meaningful reflection and takeaways. 🫶🏽", stars: 5 },
		{ id: 5, name: "Leonard Lim", title: "Testimony #5", text: "Have had a relaxing and reflective session with the making of scent inhaler and doing a simple screening. Mavis was very helpful and informative and patient in guiding us to get to know our emotions and creating our own scent inhaler.", stars: 5 },
		{ id: 6, name: "Amanda", title: "Testimony #5", text: "和Hui Tzi的咨询经历让我感到非常安心。她总是很耐心地倾听，不会急着下结论，而是一步一步陪伴我去理解自己的情绪和想法。她给我的感觉就像一个可靠的伙伴，让我在脆弱的时候不再觉得孤单。很感谢慧姿的陪伴和引导，让我学会更温柔地对待自己。", stars: 5 },
		{ id: 7, name: "Xin Jie", title: "Testimony #5", text: "I'm really thankful for the sessions I had with Clara. She created a safe and supportive space where I could share openly without feeling judged. Clara guided me with practical tools while also helping me understand myself on a deeper level. Her warmth and encouragement gave me the courage to face challenges with more clarity and strength. Truly grateful for her guidance and kindness.", stars: 5 },
		{ id: 8, name: "Daniel", title: "Testimony #5", text: "Having sessions with Mavis at Capyness Psychology has been such a meaningful experience. She is gentle, empathetic, and really takes the time to understand what I'm going through.", stars: 5 }

	];

	let currentIndex = $state(0);
	let itemsPerSlide = $state(3);
	let testimonialScroller: HTMLElement;

	const updateItemsPerSlide = () => {
		itemsPerSlide = window.innerWidth >= 992 ? 3 : 1;
		currentIndex = 0;
	};

	const totalSlides = $derived(() => Math.ceil(testimonials.length / itemsPerSlide));

	const nextTestimonials = () => {
		currentIndex = (currentIndex + 1) % totalSlides();
	};

	const previousTestimonials = () => {
		currentIndex = (currentIndex - 1 + totalSlides()) % totalSlides();
	};

	const getStars = (count: number) =>
		Array(5)
			.fill(0)
			.map((_, i) => i < count);

	// OnMount
	onMount(() => {
		therapistScrollerTranslateX = -(therapistScroller.clientWidth * currentTherapistIndex);

		setTimeout(() => {
			therapistScroller.classList.add('transition-transform', 'duration-500', 'ease-in-out');
			testimonialScroller.classList.add('transition-transform', 'duration-500', 'ease-in-out');
		}, 10);

		// define resize handler
		const handleResize = () => {
			resetTherapistScroller();
			updateItemsPerSlide();
		};

		// listen for resize
		window.addEventListener("resize", handleResize);

		// cleanup
		return () => {
			window.removeEventListener("resize", handleResize);
		};
	});
</script>

<!-- Page Metadata -->
<svelte:head>
	<title>Capyness - Home</title>
	<meta
		name="description"
		content="Capyness Psychology Centre offers professional mental health services including therapy, and counselling, by registered psychologists in Klang Valley, supporting everyone's emotional well-being in a safe and confidential environment."
	/>
</svelte:head>

<div class="overflow-x-hidden">
	<div
		id="banner"
		class="relative flex h-screen flex-col items-center justify-center"
		use:fadeInOnView
		onenterview={() => (bannerVisible = true)}
	>
		<img
			src="/images/CapynessMascot.svg"
			alt="Capybara Graphics"
			class="mb-5 max-w-3/5 md:max-w-none"
		/>
		{#if bannerVisible}
			<h1
				class="mb-4 text-center text-3xl font-semibold md:mb-12 lg:**:text-5xl"
				transition:fly={{ duration: 1000, y: -200 }}
			>
				Your Capy Companion in Mental Wellness
			</h1>
			<div transition:fly={{ duration: 1000, y: -200, delay: 300 }}>
				<Button
					onClick={handleBooking}
					color="one"
					label="Book a Session"
					size="large"
				></Button>
			</div>
		{/if}
	</div>
	<div id="landing-clip"></div>
	<div id="landing-content" class="flex flex-col items-center px-5">
		<div id="our-services" class="relative z-10 -mt-[5vh]">
			<h2>Our Services</h2>
			<div id="services" class="flex flex-row flex-wrap items-stretch justify-center gap-9 p-5">
				{#each services as service}
					<div
						class="service-container border-primary flex max-w-[280px] min-w-[280px] flex-1/4 flex-col items-center justify-start rounded-[35px] border py-5"
						use:fadeInOnView
						onenterview={() => (serviceVisible = true)}
					>
						{#if serviceVisible}
							<img
								src={service.imageURL}
								alt="{service.title} Icon"
								transition:fly={{ duration: 1000, y: 200 }}
							/>
							<h3
								class="text-primary text-center text-xl font-bold"
								transition:fly={{ duration: 1000, y: 200, delay: 300 }}
							>
								{service.title}
							</h3>
							<p
								class="text-primary-lighter mb-6 text-center text-base font-bold"
								transition:fly={{ duration: 1000, y: 200, delay: 600 }}
							>
								{service.description}
							</p>
							<div>
								<ul
									class="text-primary flex list-disc flex-col items-center text-left text-base font-normal custom-ul-list"
									transition:fly={{ duration: 1000, y: 200, delay: 900 }}
								>
									{#each service.items as item}
										<li>{item}</li>
									{/each}
								</ul>
							</div>
						{/if}
					</div>
				{/each}
			</div>
		</div>
		<div class="mt-10 text-center text-3xl font-bold text-primary-lighter">
			for a <span class="text-primary italic">healthier, happier</span> you.
		</div>
		<div class="relative mt-16 mb-20 flex items-center justify-center">
			<img src="/images/quote-box-2.png" class="Quote Background" alt="" />
			<div
				class="absolute top-1/2 left-1/2 flex w-4/5 max-w-[1000px] -translate-x-1/2 -translate-y-1/2 transform flex-col gap-2 text-center text-base font-light text-white md:gap-10 md:text-2xl"
			>
				<span class="italic"
					>At Capyness, we help you float through life's challenges with the calm and charm of a
					capybara. Let's take it slow, together.</span
				>
				<div class="flex flex-col items-center gap-4 d-flex flex-row" style="justify-content: space-evenly">
					<!-- <a href={`/packages?selected=${freeSession?.id ?? uuid()}`} class="underline"
						>Free Mental Health Screening</a
					> -->
					<a href={`/packages?selected=${mostPopularPackage?.id ?? uuid()}`} class="underline"
						>First Trial Therapy</a
					>
				</div>
			</div>
		</div>
		<div id="therapist-info" class="mb-20 flex flex-col items-center justify-start gap-0">
			<h2>Meet your Capy Therapist</h2>
			<div class="flex flex-row items-center justify-between">
				<button
					onclick={() => previousTherapists()}
					aria-label="Previous Therapist"
					class="cursor-pointer"
				>
					<svg
						width="52"
						height="53"
						viewBox="0 0 52 53"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<g filter="url(#filter0_d_553_847)">
							<path
								d="M46 24C46 20.0444 44.827 16.1776 42.6294 12.8886C40.4318 9.59961 37.3082 7.03616 33.6537 5.52241C29.9991 4.00866 25.9778 3.61259 22.0982 4.38429C18.2186 5.156 14.6549 7.06081 11.8579 9.85786C9.06081 12.6549 7.156 16.2186 6.38429 20.0982C5.61259 23.9778 6.00866 27.9991 7.52241 31.6537C9.03616 35.3082 11.5996 38.4318 14.8886 40.6294C18.1776 42.827 22.0444 44 26 44C28.6267 44.0008 31.2277 43.484 33.6546 42.4792C36.0815 41.4744 38.2866 40.0012 40.1439 38.1439C42.0012 36.2866 43.4744 34.0815 44.4792 31.6546C45.484 29.2277 46.0008 26.6267 46 24ZM22.28 31.38L16.56 25.38C16.4787 25.2906 16.4113 25.1894 16.36 25.08C16.2763 24.985 16.2087 24.8769 16.16 24.76C16.0561 24.5201 16.0025 24.2614 16.0025 24C16.0025 23.7386 16.0561 23.4799 16.16 23.24C16.2567 22.9952 16.3992 22.7712 16.58 22.58L22.58 16.58C22.9566 16.2034 23.4674 15.9918 24 15.9918C24.5326 15.9918 25.0434 16.2034 25.42 16.58C25.7966 16.9566 26.0082 17.4674 26.0082 18C26.0082 18.5326 25.7966 19.0434 25.42 19.42L22.82 22L34 22C34.5304 22 35.0391 22.2107 35.4142 22.5858C35.7893 22.9609 36 23.4696 36 24C36 24.5304 35.7893 25.0391 35.4142 25.4142C35.0391 25.7893 34.5304 26 34 26L22.68 26L25.18 28.62C25.3612 28.8104 25.5032 29.0347 25.5977 29.2799C25.6923 29.5252 25.7376 29.7867 25.7311 30.0495C25.7246 30.3123 25.6664 30.5712 25.5598 30.8115C25.4533 31.0518 25.3004 31.2688 25.11 31.45C24.9196 31.6312 24.6953 31.7732 24.4501 31.8677C24.2048 31.9623 23.9433 32.0076 23.6805 32.0011C23.4177 31.9946 23.1588 31.9364 22.9185 31.8298C22.6782 31.7233 22.4612 31.5704 22.28 31.38Z"
								fill="#897157"
							/>
						</g>
						<defs>
							<filter
								id="filter0_d_553_847"
								x="0"
								y="1"
								width="52"
								height="52"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feColorMatrix
									in="SourceAlpha"
									type="matrix"
									values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
									result="hardAlpha"
								/>
								<feOffset dy="3" />
								<feGaussianBlur stdDeviation="3" />
								<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.161 0" />
								<feBlend
									mode="normal"
									in2="BackgroundImageFix"
									result="effect1_dropShadow_553_847"
								/>
								<feBlend
									mode="normal"
									in="SourceGraphic"
									in2="effect1_dropShadow_553_847"
									result="shape"
								/>
							</filter>
						</defs>
					</svg>
				</button>
				<div class="w-[60vw] max-w-[700px] gap-0 overflow-x-clip">
					<div
						bind:this={therapistScroller}
						style="transform: translateX({therapistScrollerTranslateX}px);"
						class="flex flex-row flex-nowrap items-start justify-start"
					>
						{#each therapistsList as therapist}
							<div class="flex min-w-full flex-col items-center justify-start">
								<div
									class="relative -mt-[7%] mb-[10%] flex w-full flex-row items-center justify-center"
								>
									<span
										class="capy-words text-primary -mt-[10%] -mr-[20px] -ml-[75px] hidden text-right text-[13px] font-bold md:block"
										>*Clears throat..*</span
									>
									<div
										class="bg-tertiary flex aspect-square w-3/5 max-w-[350px] flex-row items-center justify-center rounded-full"
										class:overflow-hidden={therapist.imageURL && therapist.imageURL !== ''}
									>
										{#if therapist.imageURL && therapist.imageURL !== ''}
											<img
												src={therapist.imageURL}
												alt="Therapist Profile Picture"
											/>
										{:else}
											<img
												class="-mb-[30%] w-4/5"
												src="/images/DefaultTherapistCapy.svg"
												alt="Default Therapist Profile Picture"
											/>
										{/if}
									</div>
								</div>
								<h3 class="text-primary mb-2 text-center text-3xl font-bold">
									{therapist.name || 'Capy Therapist'}
								</h3>
								<h4 class="text-primary mb-2 text-center text-xl font-bold italic">Professional Qualifications</h4>
								{#if therapist.professionalQualifications}
									<h4 class="text-primary mb-2 text-center font-normal italic">
										{#each therapist.professionalQualifications.split(',').map(q => q.trim()).filter(q => q) as qualification}
											{qualification}
											{#if qualification !== therapist.professionalQualifications.split(',').map(q => q.trim()).filter(q => q).slice(-1)[0]}
												<br />
											{/if}
										{/each}
									</h4>
								{/if}
								<h4 class="text-primary mb-2 text-center text-xl font-bold italic">Professional Affiliations</h4>
								{#if therapist.professionalAffiliation}
									<h4 class="text-primary mb-2 text-center font-normal italic">
										{#each therapist.professionalAffiliation.split(',').map(a => a.trim()).filter(a => a) as affiliation}
											{affiliation}
											{#if affiliation !== therapist.professionalAffiliation.split(',').map(a => a.trim()).filter(a => a).slice(-1)[0]}
												<br />
											{/if}
										{/each}
									</h4>
								{/if}
								{#if therapist.languages}
									<p class="text-primary mb-7 text-center text-base font-bold">
										Languages: {therapist.languages}
									</p>
								{:else}
									<div class="mb-7"></div>
								{/if}
								{#if therapist.introduction1}
									<p class="text-primary text-center text-base font-normal">
										{therapist.introduction1}
									</p>
									<br />
								{/if}
								{#if therapist.introduction2}
									<p class="text-primary text-center text-base font-normal">
										{therapist.introduction2}
									</p>
									<br />
								{/if}
								{#if therapist.introduction3}
									<p class="text-primary text-center text-base font-normal">
										{therapist.introduction3}
									</p>
								{/if}
							</div>
						{/each}
					</div>
				</div>
				<button onclick={() => nextTherapists()} aria-label="Next Therapist" class="cursor-pointer">
					<svg
						width="52"
						height="53"
						viewBox="0 0 52 53"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<g filter="url(#filter0_d_553_841)">
							<path
								d="M6 24C6 27.9556 7.17298 31.8224 9.37061 35.1114C11.5682 38.4004 14.6918 40.9638 18.3463 42.4776C22.0009 43.9913 26.0222 44.3874 29.9018 43.6157C33.7814 42.844 37.3451 40.9392 40.1421 38.1421C42.9392 35.3451 44.844 31.7814 45.6157 27.9018C46.3874 24.0222 45.9913 20.0009 44.4776 16.3463C42.9638 12.6918 40.4004 9.56824 37.1114 7.37061C33.8224 5.17298 29.9556 4 26 4C23.3733 3.99921 20.7723 4.51599 18.3454 5.5208C15.9185 6.52562 13.7134 7.99878 11.8561 9.85611C9.99878 11.7134 8.52562 13.9185 7.5208 16.3454C6.51599 18.7723 5.99921 21.3733 6 24ZM29.72 16.62L35.44 22.62C35.5213 22.7094 35.5887 22.8106 35.64 22.92C35.7237 23.015 35.7913 23.1231 35.84 23.24C35.9439 23.4799 35.9975 23.7386 35.9975 24C35.9975 24.2614 35.9439 24.5201 35.84 24.76C35.7433 25.0048 35.6008 25.2288 35.42 25.42L29.42 31.42C29.0434 31.7966 28.5326 32.0082 28 32.0082C27.4674 32.0082 26.9566 31.7966 26.58 31.42C26.2034 31.0434 25.9918 30.5326 25.9918 30C25.9918 29.4674 26.2034 28.9566 26.58 28.58L29.18 26H18C17.4696 26 16.9609 25.7893 16.5858 25.4142C16.2107 25.0391 16 24.5304 16 24C16 23.4696 16.2107 22.9609 16.5858 22.5858C16.9609 22.2107 17.4696 22 18 22H29.32L26.82 19.38C26.6388 19.1896 26.4968 18.9653 26.4023 18.7201C26.3077 18.4748 26.2624 18.2133 26.2689 17.9505C26.2754 17.6877 26.3336 17.4288 26.4402 17.1885C26.5467 16.9482 26.6996 16.7312 26.89 16.55C27.0804 16.3688 27.3047 16.2268 27.5499 16.1323C27.7952 16.0377 28.0567 15.9924 28.3195 15.9989C28.5823 16.0054 28.8412 16.0636 29.0815 16.1702C29.3218 16.2767 29.5388 16.4296 29.72 16.62Z"
								fill="#897157"
							/>
						</g>
						<defs>
							<filter
								id="filter0_d_553_841"
								x="0"
								y="1"
								width="52"
								height="52"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feColorMatrix
									in="SourceAlpha"
									type="matrix"
									values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
									result="hardAlpha"
								/>
								<feOffset dy="3" />
								<feGaussianBlur stdDeviation="3" />
								<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.161 0" />
								<feBlend
									mode="normal"
									in2="BackgroundImageFix"
									result="effect1_dropShadow_553_841"
								/>
								<feBlend
									mode="normal"
									in="SourceGraphic"
									in2="effect1_dropShadow_553_841"
									result="shape"
								/>
							</filter>
						</defs>
					</svg>
				</button>
			</div>
		</div>
		<img src="/images/diamond.svg" alt="Brown Diamond Shape" />
		<div id="testimonials" class="mb-20 w-4/5">
			<h3 class="text-primary my-6 text-center text-3xl font-bold">What people are saying:</h3>
			<div
				class="border-primary md: flex w-full flex-row flex-nowrap flex-wrap items-center justify-evenly gap-y-10 border-y py-12"
			>
				<div class="testimonial" use:fadeInOnView onenterview={() => (sessions.target = 2000)}>
					<p>Attended</p>
					<h2>{formatter.format(Number(sessions.current.toFixed(0)))}+</h2>
					<p>Sessions</p>
				</div>
				<div class="testimonial" use:fadeInOnView onenterview={() => (workshops.target = 50)}>
					<p>Conducted</p>
					<h2>{formatter.format(Number(workshops.current.toFixed(0)))}+</h2>
					<p>Workshops</p>
				</div>
				<div class="testimonial" use:fadeInOnView onenterview={() => (individuals.target = 1000)}>
					<p>Helped</p>
					<h2>{formatter.format(Number(individuals.current.toFixed(0)))}+</h2>
					<p>Individuals</p>
				</div>
				<div class="testimonial" use:fadeInOnView onenterview={() => (awareness.target = 100)}>
					<p>Raised</p>
					<h2>{formatter.format(Number(awareness.current.toFixed(0)))}+</h2>
					<p>Mental Health Awareness</p>
				</div>
			</div>
		</div>


		<!-- Testimonials Section -->
		<div class="relative w-4/5 mx-auto mb-20 text-center overflow-hidden mobile-width-full">
			<h2 class="text-primary my-6 text-center text-3xl font-bold">What Our Client Says</h2>
			<p class="mb-10">Here is what our clients had to say about Capyness Psychology</p>

			<!-- Desktop carousel (3 per slide with animation) -->
			<div class="hidden lg:flex relative items-center justify-between">
				<button class="control-btn flex-shrink-0" onclick={previousTestimonials} aria-label="Previous testimonial2">
					<svg
						width="52"
						height="53"
						viewBox="0 0 52 53"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<g filter="url(#filter0_d_553_847)">
							<path
								d="M46 24C46 20.0444 44.827 16.1776 42.6294 12.8886C40.4318 9.59961 37.3082 7.03616 33.6537 5.52241C29.9991 4.00866 25.9778 3.61259 22.0982 4.38429C18.2186 5.156 14.6549 7.06081 11.8579 9.85786C9.06081 12.6549 7.156 16.2186 6.38429 20.0982C5.61259 23.9778 6.00866 27.9991 7.52241 31.6537C9.03616 35.3082 11.5996 38.4318 14.8886 40.6294C18.1776 42.827 22.0444 44 26 44C28.6267 44.0008 31.2277 43.484 33.6546 42.4792C36.0815 41.4744 38.2866 40.0012 40.1439 38.1439C42.0012 36.2866 43.4744 34.0815 44.4792 31.6546C45.484 29.2277 46.0008 26.6267 46 24ZM22.28 31.38L16.56 25.38C16.4787 25.2906 16.4113 25.1894 16.36 25.08C16.2763 24.985 16.2087 24.8769 16.16 24.76C16.0561 24.5201 16.0025 24.2614 16.0025 24C16.0025 23.7386 16.0561 23.4799 16.16 23.24C16.2567 22.9952 16.3992 22.7712 16.58 22.58L22.58 16.58C22.9566 16.2034 23.4674 15.9918 24 15.9918C24.5326 15.9918 25.0434 16.2034 25.42 16.58C25.7966 16.9566 26.0082 17.4674 26.0082 18C26.0082 18.5326 25.7966 19.0434 25.42 19.42L22.82 22L34 22C34.5304 22 35.0391 22.2107 35.4142 22.5858C35.7893 22.9609 36 23.4696 36 24C36 24.5304 35.7893 25.0391 35.4142 25.4142C35.0391 25.7893 34.5304 26 34 26L22.68 26L25.18 28.62C25.3612 28.8104 25.5032 29.0347 25.5977 29.2799C25.6923 29.5252 25.7376 29.7867 25.7311 30.0495C25.7246 30.3123 25.6664 30.5712 25.5598 30.8115C25.4533 31.0518 25.3004 31.2688 25.11 31.45C24.9196 31.6312 24.6953 31.7732 24.4501 31.8677C24.2048 31.9623 23.9433 32.0076 23.6805 32.0011C23.4177 31.9946 23.1588 31.9364 22.9185 31.8298C22.6782 31.7233 22.4612 31.5704 22.28 31.38Z"
								fill="#897157"
							/>
						</g>
						<defs>
							<filter
								id="filter0_d_553_847"
								x="0"
								y="1"
								width="52"
								height="52"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feColorMatrix
									in="SourceAlpha"
									type="matrix"
									values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
									result="hardAlpha"
								/>
								<feOffset dy="3" />
								<feGaussianBlur stdDeviation="3" />
								<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.161 0" />
								<feBlend
									mode="normal"
									in2="BackgroundImageFix"
									result="effect1_dropShadow_553_847"
								/>
								<feBlend
									mode="normal"
									in="SourceGraphic"
									in2="effect1_dropShadow_553_847"
									result="shape"
								/>
							</filter>
						</defs>
					</svg>
				</button>

				<div class="w-full overflow-hidden mx-4">
					<div
						bind:this={testimonialScroller}
						style="transform: translateX(-{currentIndex * 100}%);"
						class="flex flex-row flex-nowrap transition-transform duration-500 ease-in-out"
					>
						{#each Array(totalSlides()) as _, slideIndex}
							<div class="flex min-w-full gap-4">
								{#each testimonials.slice(slideIndex * itemsPerSlide, slideIndex * itemsPerSlide + itemsPerSlide) as t}
									<div class="bg-white border rounded-xl shadow p-6 text-center" style="width: calc((100% - 2rem) / 3);">
										<div class="flex justify-center mb-5">
											{#each getStars(t.stars) as filled}
												<span class="star">{filled ? '★' : ''}</span>
											{/each}
										</div>
										<p class="text-sm mb-5">{t.text}</p>
										<p class="font-semibold">{t.name}</p>
									</div>
								{/each}
							</div>
						{/each}
					</div>
				</div>

				<button class="control-btn flex-shrink-0" onclick={nextTestimonials} aria-label="Next testimonial">
					<svg
						width="52"
						height="53"
						viewBox="0 0 52 53"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<g filter="url(#filter0_d_553_841)">
							<path
								d="M6 24C6 27.9556 7.17298 31.8224 9.37061 35.1114C11.5682 38.4004 14.6918 40.9638 18.3463 42.4776C22.0009 43.9913 26.0222 44.3874 29.9018 43.6157C33.7814 42.844 37.3451 40.9392 40.1421 38.1421C42.9392 35.3451 44.844 31.7814 45.6157 27.9018C46.3874 24.0222 45.9913 20.0009 44.4776 16.3463C42.9638 12.6918 40.4004 9.56824 37.1114 7.37061C33.8224 5.17298 29.9556 4 26 4C23.3733 3.99921 20.7723 4.51599 18.3454 5.5208C15.9185 6.52562 13.7134 7.99878 11.8561 9.85611C9.99878 11.7134 8.52562 13.9185 7.5208 16.3454C6.51599 18.7723 5.99921 21.3733 6 24ZM29.72 16.62L35.44 22.62C35.5213 22.7094 35.5887 22.8106 35.64 22.92C35.7237 23.015 35.7913 23.1231 35.84 23.24C35.9439 23.4799 35.9975 23.7386 35.9975 24C35.9975 24.2614 35.9439 24.5201 35.84 24.76C35.7433 25.0048 35.6008 25.2288 35.42 25.42L29.42 31.42C29.0434 31.7966 28.5326 32.0082 28 32.0082C27.4674 32.0082 26.9566 31.7966 26.58 31.42C26.2034 31.0434 25.9918 30.5326 25.9918 30C25.9918 29.4674 26.2034 28.9566 26.58 28.58L29.18 26H18C17.4696 26 16.9609 25.7893 16.5858 25.4142C16.2107 25.0391 16 24.5304 16 24C16 23.4696 16.2107 22.9609 16.5858 22.5858C16.9609 22.2107 17.4696 22 18 22H29.32L26.82 19.38C26.6388 19.1896 26.4968 18.9653 26.4023 18.7201C26.3077 18.4748 26.2624 18.2133 26.2689 17.9505C26.2754 17.6877 26.3336 17.4288 26.4402 17.1885C26.5467 16.9482 26.6996 16.7312 26.89 16.55C27.0804 16.3688 27.3047 16.2268 27.5499 16.1323C27.7952 16.0377 28.0567 15.9924 28.3195 15.9989C28.5823 16.0054 28.8412 16.0636 29.0815 16.1702C29.3218 16.2767 29.5388 16.4296 29.72 16.62Z"
								fill="#897157"
							/>
						</g>
						<defs>
							<filter
								id="filter0_d_553_841"
								x="0"
								y="1"
								width="52"
								height="52"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feColorMatrix
									in="SourceAlpha"
									type="matrix"
									values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
									result="hardAlpha"
								/>
								<feOffset dy="3" />
								<feGaussianBlur stdDeviation="3" />
								<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.161 0" />
								<feBlend
									mode="normal"
									in2="BackgroundImageFix"
									result="effect1_dropShadow_553_841"
								/>
								<feBlend
									mode="normal"
									in="SourceGraphic"
									in2="effect1_dropShadow_553_841"
									result="shape"
								/>
							</filter>
						</defs>
					</svg>
				</button>
			</div>

			<!-- Mobile carousel (1 per slide) -->
			<div class="flex relative lg:hidden items-center justify-between">
				<button class="control-btn flex-shrink-0" onclick={previousTestimonials} aria-label="Previous testimonial2">
					<svg
						width="52"
						height="53"
						viewBox="0 0 52 53"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<g filter="url(#filter0_d_553_847)">
							<path
								d="M46 24C46 20.0444 44.827 16.1776 42.6294 12.8886C40.4318 9.59961 37.3082 7.03616 33.6537 5.52241C29.9991 4.00866 25.9778 3.61259 22.0982 4.38429C18.2186 5.156 14.6549 7.06081 11.8579 9.85786C9.06081 12.6549 7.156 16.2186 6.38429 20.0982C5.61259 23.9778 6.00866 27.9991 7.52241 31.6537C9.03616 35.3082 11.5996 38.4318 14.8886 40.6294C18.1776 42.827 22.0444 44 26 44C28.6267 44.0008 31.2277 43.484 33.6546 42.4792C36.0815 41.4744 38.2866 40.0012 40.1439 38.1439C42.0012 36.2866 43.4744 34.0815 44.4792 31.6546C45.484 29.2277 46.0008 26.6267 46 24ZM22.28 31.38L16.56 25.38C16.4787 25.2906 16.4113 25.1894 16.36 25.08C16.2763 24.985 16.2087 24.8769 16.16 24.76C16.0561 24.5201 16.0025 24.2614 16.0025 24C16.0025 23.7386 16.0561 23.4799 16.16 23.24C16.2567 22.9952 16.3992 22.7712 16.58 22.58L22.58 16.58C22.9566 16.2034 23.4674 15.9918 24 15.9918C24.5326 15.9918 25.0434 16.2034 25.42 16.58C25.7966 16.9566 26.0082 17.4674 26.0082 18C26.0082 18.5326 25.7966 19.0434 25.42 19.42L22.82 22L34 22C34.5304 22 35.0391 22.2107 35.4142 22.5858C35.7893 22.9609 36 23.4696 36 24C36 24.5304 35.7893 25.0391 35.4142 25.4142C35.0391 25.7893 34.5304 26 34 26L22.68 26L25.18 28.62C25.3612 28.8104 25.5032 29.0347 25.5977 29.2799C25.6923 29.5252 25.7376 29.7867 25.7311 30.0495C25.7246 30.3123 25.6664 30.5712 25.5598 30.8115C25.4533 31.0518 25.3004 31.2688 25.11 31.45C24.9196 31.6312 24.6953 31.7732 24.4501 31.8677C24.2048 31.9623 23.9433 32.0076 23.6805 32.0011C23.4177 31.9946 23.1588 31.9364 22.9185 31.8298C22.6782 31.7233 22.4612 31.5704 22.28 31.38Z"
								fill="#897157"
							/>
						</g>
						<defs>
							<filter
								id="filter0_d_553_847"
								x="0"
								y="1"
								width="52"
								height="52"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feColorMatrix
									in="SourceAlpha"
									type="matrix"
									values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
									result="hardAlpha"
								/>
								<feOffset dy="3" />
								<feGaussianBlur stdDeviation="3" />
								<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.161 0" />
								<feBlend
									mode="normal"
									in2="BackgroundImageFix"
									result="effect1_dropShadow_553_847"
								/>
								<feBlend
									mode="normal"
									in="SourceGraphic"
									in2="effect1_dropShadow_553_847"
									result="shape"
								/>
							</filter>
						</defs>
					</svg>
				</button>

				<div class="w-full overflow-hidden mx-4">
					<div
						style="transform: translateX(-{currentIndex * 100}%);"
						class="flex flex-row flex-nowrap transition-transform duration-500 ease-in-out"
					>
						{#each testimonials as t}
							<div class="min-w-full">
								<div class="bg-white border rounded-xl shadow p-6 text-center">
									<div class="flex justify-center mb-5">
										{#each getStars(t.stars) as filled}
											<span class="star">{filled ? '★' : ''}</span>
										{/each}
									</div>
									<p class="text-sm mb-5">{t.text}</p>
									<p class="font-semibold">{t.name}</p>
								</div>
							</div>
						{/each}
					</div>
				</div>

				<button class="control-btn flex-shrink-0" onclick={nextTestimonials} aria-label="Next testimonial">
					<svg
						width="52"
						height="53"
						viewBox="0 0 52 53"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<g filter="url(#filter0_d_553_841)">
							<path
								d="M6 24C6 27.9556 7.17298 31.8224 9.37061 35.1114C11.5682 38.4004 14.6918 40.9638 18.3463 42.4776C22.0009 43.9913 26.0222 44.3874 29.9018 43.6157C33.7814 42.844 37.3451 40.9392 40.1421 38.1421C42.9392 35.3451 44.844 31.7814 45.6157 27.9018C46.3874 24.0222 45.9913 20.0009 44.4776 16.3463C42.9638 12.6918 40.4004 9.56824 37.1114 7.37061C33.8224 5.17298 29.9556 4 26 4C23.3733 3.99921 20.7723 4.51599 18.3454 5.5208C15.9185 6.52562 13.7134 7.99878 11.8561 9.85611C9.99878 11.7134 8.52562 13.9185 7.5208 16.3454C6.51599 18.7723 5.99921 21.3733 6 24ZM29.72 16.62L35.44 22.62C35.5213 22.7094 35.5887 22.8106 35.64 22.92C35.7237 23.015 35.7913 23.1231 35.84 23.24C35.9439 23.4799 35.9975 23.7386 35.9975 24C35.9975 24.2614 35.9439 24.5201 35.84 24.76C35.7433 25.0048 35.6008 25.2288 35.42 25.42L29.42 31.42C29.0434 31.7966 28.5326 32.0082 28 32.0082C27.4674 32.0082 26.9566 31.7966 26.58 31.42C26.2034 31.0434 25.9918 30.5326 25.9918 30C25.9918 29.4674 26.2034 28.9566 26.58 28.58L29.18 26H18C17.4696 26 16.9609 25.7893 16.5858 25.4142C16.2107 25.0391 16 24.5304 16 24C16 23.4696 16.2107 22.9609 16.5858 22.5858C16.9609 22.2107 17.4696 22 18 22H29.32L26.82 19.38C26.6388 19.1896 26.4968 18.9653 26.4023 18.7201C26.3077 18.4748 26.2624 18.2133 26.2689 17.9505C26.2754 17.6877 26.3336 17.4288 26.4402 17.1885C26.5467 16.9482 26.6996 16.7312 26.89 16.55C27.0804 16.3688 27.3047 16.2268 27.5499 16.1323C27.7952 16.0377 28.0567 15.9924 28.3195 15.9989C28.5823 16.0054 28.8412 16.0636 29.0815 16.1702C29.3218 16.2767 29.5388 16.4296 29.72 16.62Z"
								fill="#897157"
							/>
						</g>
						<defs>
							<filter
								id="filter0_d_553_841"
								x="0"
								y="1"
								width="52"
								height="52"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feColorMatrix
									in="SourceAlpha"
									type="matrix"
									values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
									result="hardAlpha"
								/>
								<feOffset dy="3" />
								<feGaussianBlur stdDeviation="3" />
								<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.161 0" />
								<feBlend
									mode="normal"
									in2="BackgroundImageFix"
									result="effect1_dropShadow_553_841"
								/>
								<feBlend
									mode="normal"
									in="SourceGraphic"
									in2="effect1_dropShadow_553_841"
									result="shape"
								/>
							</filter>
						</defs>
					</svg>
				</button>
			</div>
		</div>


		<!-- packages session -->
		<div id="packages-container" class="mb-20">

			<section class="therapy-section">
				<div class="container">
					<div class="section-header">
						<h2 class="main-heading">Professional Therapy Services</h2>
						<p class="main-subtitle">Conducted by a Registered Clinical Psychologist</p>
						<p class="cta-text">Start your mental health journey today with our proven approach</p>
					</div>

					<div class="services-grid">

						<!-- Most Popular Service Block -->
						{#if mostPopularPackage}
						<div class="main-service has-popular-ribbon">
							<h3 class="service-title">{mostPopularSessionName}</h3>

							{#if firstTrial}
							<div class="trial-offer">
								<div class="trial-title">Redeem Your First Trial Today!</div>
								<div class="trial-price">RM {firstTrial?.price ?? 0}</div>
								<div class="trial-note">In-person or Online</div>
							</div>
							{/if}

							{#if oneSession}
							<div class="regular-pricing">
								<div class="regular-title">Regular Sessions</div>
								<div class="regular-price">RM {oneSession?.price ?? 0}/session</div>
							</div>
							{/if}

							<a href="/login?redirectTo={encodeURIComponent('/packages?selected=' + (mostPopularPackage?.id ?? ''))}" class="main-cta">Start Your Journey</a>
						</div>
						{/if}

						<!-- Package Deals -->
						<div class="package-deals">
							{#if individualPackages.length > 0}
								{#each individualPackages as pkg, i}
								<div
									class="package-card"
									class:best-value={pkg.isBestValue}
									style="animation-delay: {i * 80}ms"
								>
									<div class="package-card-inner">
										<div class="package-card-header">
											{#if pkg.sessionName}
												<div class="package-type">{pkg.sessionName}</div>
											{/if}
											<h4 class="package-title">{pkg.name}</h4>
										</div>
										<div class="package-card-details">
											{#if pkg.originalPrice && pkg.originalPrice > pkg.price}
												<span class="savings-badge">Save RM {pkg.originalPrice - pkg.price}</span>
											{/if}
											<div class="package-pricing">
												{#if pkg.originalPrice && pkg.originalPrice > pkg.price}
													<div class="original-price">RM {pkg.originalPrice}</div>
												{/if}
												<div class="package-price">RM {pkg.price}</div>
												<div class="per-session">RM {pkg.pricePerSession}/session</div>
											</div>
											{#if pkg.description}
												<div class="package-desc">{pkg.description}</div>
											{/if}
										</div>
									</div>
									<a href="/login?redirectTo={encodeURIComponent('/packages?selected=' + pkg.id)}" class="package-cta">Learn More</a>
								</div>
								{/each}
							{/if}
						</div>
					</div>

					<div class="view-all-link">
						<a href="/packages" class="view-all-btn">View All Services & Packages →</a>
					</div>
				</div>
			</section>
		</div>
		<!-- end task -->

		<div id="contact" class="mb-20 flex w-full flex-col items-center justify-start gap-0">
			<div class="mb-6 flex flex-row flex-nowrap items-center justify-center gap-4 w-100">
				<img src="/images/diamond.svg" alt="Brown Diamond Shape" />
				<h3 class="text-4xl font-bold">Get in Touch!</h3>
				<img src="/images/diamond.svg" alt="Brown Diamond Shape" />
			</div>
			<div class="contact-content">
				<div class="contact-info">
					<h4 class="contact-heading">Contact Us</h4>
					<div class="contact-item">
						<img src="/images/phone_brown.svg" alt="Phone" width="18" height="18" />
						<a href="tel:+60175831120">+60 17-583 1120</a>
					</div>
					<div class="contact-item">
						<img src="/images/email_brown.svg" alt="Email" width="18" height="18" />
						<a href="mailto:info@capyness.com">hello@capynesspsychology.com</a>
					</div>
					<div class="contact-item">
						<img src="/images/location_brown.svg" alt="Location" width="18" height="18" />
						<span>9-2, Jalan PJU 5/4,<br/>Dataran Sunway Kota Damansara,<br/>47810, Petaling Jaya, Selangor</span>
					</div>
					<h4 class="contact-heading mt-8">Opening Hours</h4>
					<div class="contact-item">
						<img src="/images/clock_brown.svg" alt="Operation Time" width="18" height="18" />
						<span>Monday - Saturday &nbsp; 10am - 7pm <br/>*Close on Public Holidays</span>
					</div>
					<h4 class="contact-heading mt-8">Follow Us</h4>
					<div class="contact-social">
						<a href="https://wa.me/60175831120" target="_blank" rel="noopener noreferrer">
							<img src="/images/whatsapp.svg" alt="WhatsApp" />
						</a>
						<a
							href="https://www.instagram.com/capynesspsychology?utm_source=ig_web_button_share_sheet&igsh=cHNpZ2Vzcmg5Yzlr"
							target="_blank"
							rel="noopener noreferrer"
						>
							<img src="/images/instagram.svg" alt="Instagram" />
						</a>
						<a href="https://www.facebook.com/share/1AsXez44z7/" target="_blank" rel="noopener noreferrer">
							<img src="/images/facebook.svg" alt="Facebook" />
						</a>
						<a
							href="https://www.xiaohongshu.com/user/profile/674dd3ad000000001d02ebc6?xsec_token=YB7PukDZHlG2F0H3-0RukO-So05b0LdQ5izrBBk7mDBZ0%3D&xsec_source=app_share&xhsshare=CopyLink&appuid=629c761a000000001b02632c&apptime=1750171946&share_id=dd86129d7822429aa8b20936df126329&share_channel=copy_link"
							target="_blank"
							rel="noopener noreferrer"
						>
							<img src="/images/xhs.svg" alt="RedNote" />
						</a>
					</div>
				</div>
				<div class="contact-panel">
					{#if !isFormSubmitted}
						<form id="submit-form" method="POST" action="?/submit" use:enhance={handleSubmit}>
							<div class="form-field">
								<label for="name">Name</label>
								<input type="text" name="name" id="name" placeholder="John Doe" />
							</div>
							<div class="form-field">
								<label for="email">E-mail</label>
								<input type="email" name="email" id="email" placeholder="info@mail.com" />
							</div>
							<div class="form-field">
								<label for="serviceType">Type of service</label>
								<select name="serviceType" id="serviceType">
									{#each sessionTypesDropdown as item}
										<option value={item.name}>{item.name}</option>
									{/each}
								</select>
							</div>
							<div class="form-field">
								<label for="enquiry">Enquiry</label>
								<textarea name="enquiry" id="enquiry"></textarea>
							</div>
							<div class="mt-4">
								<Turnstile onSuccess={(token) => turnstileToken = token} />
							</div>
							<input type="hidden" name="cf-turnstile-response" value={turnstileToken} />
							{#if formError}
								<div class="mt-4 text-red-500 text-center">{formError}</div>
							{/if}
							<div class="mt-6">
								<Button type="submit" color="one" padding="medium" label="Submit" size="large"></Button>
							</div>
						</form>
					{:else}
						<div class="mt-10 text-2xl font-semibold">
							Form submitted successfully. We will get back to you soon.
						</div>
						<Button
							type="button"
							color="one"
							padding="medium"
							label="Submit Again"
							size="large"
							onClick={() => location.reload()}
						></Button>
					{/if}
				</div>
			</div>
		</div>

		<div class="border-primary mb-20 w-4/5 border-b"></div>
		<div id="faq" class="mb-20 flex w-full flex-col items-center justify-start gap-0">
			<h2
				class="text-primary-dark border-primary-dark mb-14 inline border-b px-4 pb-4 text-2xl md:text-5xl"
			>
				FAQs
			</h2>
			<div
				class="flex w-full flex-col items-stretch justify-start md:w-3/5"
				use:fadeInOnView
				onenterview={() => (faqItems[0].isExpanded = true)}
			>
				{#each faqItems as item}
					<div class="faq-item">
						<div class="faq-header mb-4 flex flex-row flex-nowrap items-center justify-start gap-5">
							<button onclick={() => (item.isExpanded = !item.isExpanded)}>
								<img
									src="/images/dropdown-icon.svg"
									alt="FAQ Dropdown Icon"
									class="cursor-pointer"
									class:faq-icon-opened={item.isExpanded}
									class:faq-icon-closed={!item.isExpanded}
								/>
							</button>

							<h3 class="text-primary-dark text-xl font-bold md:text-[26px]">{item.question}</h3>
						</div>
						{#if item.isExpanded}
							<div
								class="text-primary-dark text-sm font-normal md:text-[18px]"
								transition:slide={{ duration: 1000, axis: 'y' }}
							>
								{@html item.answer}
							</div>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	</div>
</div>

<style>
	@import url('https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500;600&display=swap');
		
	/* * {
		margin: 0;
		padding: 0;
		box-sizing: border-box;
	}
		*/
	.therapy-section {
		padding: 0px 20px;
		display: flex;
		align-items: center;
		font-family: 'Inter', sans-serif;
	}
	
	.container {
		max-width: 1200px;
		margin: 0 auto;
		width: 100%;
	}
	
	.section-header {
		text-align: center;
		margin-bottom: 50px;
	}
	
	.main-heading {
		font-family: 'Crimson Text', serif;
		font-weight: 600;
		font-size: 2.5rem;
		color: var(--main-color-primary);
		margin-bottom: 10px;
	}
	
	.main-subtitle {
		font-family: 'Crimson Text', serif;
		font-style: italic;
		font-size: 1rem;
		color: var(--main-color-primary-light);
		margin-bottom: 15px;
	}
	
	.cta-text {
		font-size: 1.1rem;
		color: var(--main-color-primary);
		font-weight: 500;
	}
	
	.services-grid {
		display: grid;
		grid-template-columns: 1fr 2fr;
		gap: 40px;
		align-items: start;
	}
	
	.main-service {
		background: white;
		border-radius: 20px;
		padding: 30px;
		box-shadow: 0 8px 25px rgba(0,0,0,0.1);
		border: 3px solid var(--main-color-primary-light);
		position: relative;
		overflow: hidden;
	}
	
	.main-service.has-popular-ribbon::before {
		content: "MOST POPULAR";
		position: absolute;
		top: 23px;
		right: -50px;
		background: var(--main-color-primary-light);
		color: white;
		padding: 5px 40px;
		font-size: 0.6rem;
		font-weight: 600;
		transform: rotate(45deg);
		letter-spacing: 1px;
	}
	
	.service-title {
		font-family: 'Crimson Text', serif;
		font-weight: 600;
		font-size: 1.8rem;
		color: var(--main-color-primary);
		margin-bottom: 15px;
		text-align: center;
	}
	
	.trial-offer {
		background: var(--main-color-primary-lighter);
		border-radius: 12px;
		padding: 20px;
		text-align: center;
		margin-bottom: 25px;
		border: 2px dashed var(--main-color-primary-light);
	}
	
	.trial-title {
		font-weight: 600;
		color: var(--main-color-primary-light);
		margin-bottom: 8px;
	}
	
	.trial-price {
		font-size: 1.5rem;
		font-weight: 600;
		color: var(--main-color-primary);
		margin-bottom: 5px;
	}
	
	.trial-note {
		font-size: 0.9rem;
		color: var(--main-color-primary-light);
	}

	.text-center-custom {
		font-weight: bold;
		color: var(--main-color-primary);
		margin-bottom: 15px;
		text-align: center;
	}

	.package-desc {
		font-weight: 600;
		color: var(--main-color-primary);
		text-align: center;
		font-size: 0.9rem;
		line-height: 1.4;
	}

	.regular-pricing {
		text-align: center;
		margin-bottom: 25px;
	}
	
	.regular-title {
		font-size: 0.9rem;
		color: var(--main-color-primary);
		margin-bottom: 5px;
	}
	
	.regular-price {
		font-size: 1.2rem;
		font-weight: 600;
		color: var(--main-color-primary);
		margin-bottom: 30px;
	}
	
	.main-cta {
		background: var(--main-color-primary-light);
		color: white;
		border: none;
		padding: 15px 30px;
		border-radius: 12px;
		font-size: 1.1rem;
		font-weight: 600;
		cursor: pointer;
		width: 100%;
		transition: all 0.3s ease;
		text-transform: uppercase;
		letter-spacing: 1px;
		display: inline-block;
		text-align: center;
	}
	
	.main-cta:hover {
		background: var(--main-color-primary-dark);
		transform: translateY(-2px);
		box-shadow: 0 6px 20px rgba(166, 124, 82, 0.3);
	}
	
	.package-deals {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20px;
	}
	
	.package-card {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		align-items: center;
		background: white;
		border-radius: 16px;
		padding: 28px 24px;
		box-shadow: 0 2px 12px rgba(137, 113, 87, 0.08);
		transform: translateY(0);
		transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease;
		position: relative;
		border: 2px solid rgba(137, 113, 87, 0.12);
		animation: cardFadeIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards;
		gap: 4px;
	}

	@keyframes cardFadeIn {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.package-card-inner {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		align-items: center;
		width: 100%;
		flex: 1;
		padding-bottom: 8px;
		gap: 2px;
	}

	.package-card-header {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		gap: 2px;
	}

	.package-card-details {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		gap: 2px;
	}

	.package-card:hover,
	.package-card.selected {
		transform: translateY(-6px);
		box-shadow: 0 12px 32px rgba(137, 113, 87, 0.16);
		border-color: var(--main-color-primary-light);
	}

	.best-value {
		border-color: var(--main-color-primary-light);
		background: linear-gradient(160deg, #ffffff 0%, #FFF8F2 50%, #FFF4EB 100%);
	}

	.best-value::after {
		content: "BEST VALUE";
		position: absolute;
		top: -12px;
		left: 50%;
		transform: translateX(-50%);
		background: linear-gradient(135deg, var(--main-color-primary-light), #C4845A);
		color: white;
		padding: 5px 18px;
		border-radius: 20px;
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 1.2px;
		box-shadow: 0 3px 10px rgba(166, 123, 91, 0.3);
		white-space: nowrap;
	}

	.package-type {
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--main-color-primary);
		text-transform: uppercase;
		letter-spacing: 0.1em;
		opacity: 0.85;
	}

	.package-title {
		font-weight: 700;
		font-size: 1.15rem;
		color: var(--main-color-primary);
		text-align: center;
		letter-spacing: -0.01em;
		margin-bottom: 6px;
	}
	
	.savings-badge {
		background: var(--saving-badge-background-color);
		color: var(--saving-badge-text-color);
		padding: 3px 10px;
		border-radius: 14px;
		font-size: 0.65rem;
		font-weight: 600;
		display: inline-block;
		letter-spacing: 0.02em;
		margin-top: 2px;
		margin-bottom: 4px;
		align-self: center;
	}
	
	.package-pricing {
		text-align: center;
		margin: 4px 0;
	}

	.original-price {
		font-size: 0.85rem;
		color: #b5a899;
		text-decoration: line-through;
	}

	.package-price {
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--main-color-primary-light);
		letter-spacing: -0.02em;
		line-height: 1.2;
	}

	.per-session {
		font-size: 0.82rem;
		color: var(--main-color-primary);
		font-weight: 500;
	}
	
	.package-cta {
		background: transparent;
		color: var(--main-color-primary-light);
		border: 2px solid var(--main-color-primary-light);
		padding: 12px 20px;
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.92rem;
		cursor: pointer;
		width: 100%;
		transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
		text-align: center;
		letter-spacing: 0.01em;
		margin-top: 4px;
	}

	.package-cta:hover {
		background: var(--main-color-primary-light);
		color: white;
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(166, 123, 91, 0.25);
	}
	
	.view-all-link {
		text-align: center;
		margin-top: 30px;
	}
	
	.view-all-btn {
		color: var(--main-color-primary-light);
		text-decoration: none;
		font-weight: 600;
		padding: 10px 20px;
		border: 2px solid var(--main-color-primary-light);
		border-radius: 25px;
		transition: all 0.3s ease;
		display: inline-block;
	}
	
	.view-all-btn:hover {
		background: var(--main-color-primary-light);
		color: white;
		transform: scale(1.05);
	}
	
	/* Mobile Responsive */
	@media (max-width: 968px) {
		.services-grid {
			grid-template-columns: 1fr;
			gap: 30px;
		}
		
		.package-deals {
			grid-template-columns: 1fr;
		}
	}
	
	@media (max-width: 768px) {
		.therapy-section {
			padding: 40px 15px;
			min-height: auto;
		}
		
		.main-heading {
			font-size: 2rem;
		}
		
		.main-service {
			padding: 25px;
		}
		
		.package-card {
			padding: 20px;
		}
	}
	
	@media (max-width: 480px) {
		.main-heading {
			font-size: 1.75rem;
		}
		
		.service-title {
			font-size: 1.5rem;
		}
		
		.main-service.has-popular-ribbon::before {
			font-size: 0.6rem;
			padding: 4px 35px;
		}
	}


	h2 {
		font-size: 38px;
		font-weight: 600;
		color: var(--color-primary);
		text-align: center;
		z-index: 2;
	}

	#banner {
		padding-block: 20vh;
		max-width: 100vw;
		max-height: 100vh;
		overflow: hidden;
		background-image: url('/images/Capyness Hero Uncropped_Brown.png');
		background-position: center;
		background-repeat: no-repeat;
		background-size: cover;
	}

	#landing-clip {
		position: relative;
		margin-top: -10vh;
		height: 10vh;
		width: 110%;
		background-color: var(--color-background);
		z-index: 100;
		clip-path: ellipse(50% 100% at 45% 100%);
	}

	#landing-content {
		position: relative;
		z-index: 200;
		background-color: var(--color-background);
	}

	.capy-words {
		animation: flashing 3s infinite;
	}

	.testimonial {
		text-align: center;

		h2 {
			margin-block: 24px;
		}

		p {
			font-size: 18px;
			font-weight: 400;
			color: var(--color-primary);
		}
	}

	#submit-form {
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		align-items: center;
		gap: 0;
		width: 100%;
		max-width: 600px;
		min-width: 300px;

		.form-field {
			display: flex;
			flex-direction: column;
			justify-content: flex-start;
			align-items: flex-start;
			gap: 0;
			width: 100%;
			margin-bottom: 20px;

			label {
				font-size: 16px;
				font-weight: 700;
				color: var(--color-primary);
				margin-bottom: 8px;
			}

			textarea {
				height: 150px;
			}
		}
	}

	.contact-content {
		display: flex;
		flex-direction: column;
		gap: 32px;
		width: 100%;
		max-width: 1100px;
	}

	.contact-panel {
		width: 100%;
		display: flex;
		justify-content: center;
	}

	.contact-info {
		width: 100%;
		background-color: #f8f5f1;
		border-radius: 16px;
		padding: 28px 32px;
		color: var(--color-primary);
	}

	.contact-heading {
		font-size: 20px;
		font-weight: 700;
		margin-bottom: 14px;
	}

	.contact-item {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		margin: 12px 0;
		font-size: 16px;
		line-height: 1.5;
	}

	.contact-item img {
		margin-top: 2px;
	}

	.contact-social {
		display: flex;
		flex-wrap: wrap;
		gap: 14px;
		margin-top: 10px;
	}

	.contact-social a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		background-color: #ffffff;
		border-radius: 999px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
	}

	.contact-social img {
		width: 22px;
		height: 22px;
	}

	@media (min-width: 992px) {
		.contact-content {
			flex-direction: row;
			align-items: stretch;
			gap: 48px;
		}

		.contact-panel,
		.contact-info {
			width: 50%;
		}

		.contact-panel {
			justify-content: flex-start;
		}

		#submit-form {
			max-width: 100%;
		}
	}

	.faq-icon-opened {
		transform: rotate(0deg);
		transition: all 0.5s ease-in-out;
	}

	.faq-icon-closed {
		transform: rotate(-90deg);
		transition: all 0.5s ease-in-out;
	}

	.faq-item:not(:last-of-type):after {
		content: '';
		display: block;
		width: 100%;
		height: 1px;
		background-color: var(--color-primary-dark);
		margin-block: 10px;
	}

	@keyframes flashing {
		0% {
			opacity: 1;
		}

		25% {
			opacity: 0;
		}

		50% {
			opacity: 1;
		}

		75% {
			opacity: 0;
		}

		100% {
			opacity: 1;
		}
	}

	.custom-ul-list {
		display: flex;
		align-items: flex-start;
		list-style-position: inside;
		width: 100%;
	}

	.testimonial-section {
  padding: 3rem 1rem;
  background: #f8f9fa;
  text-align: center;
}

.title {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #6c757d;
  margin-bottom: 2rem;
}

  .carousel-container {
    position: relative;
    overflow: hidden;
    width: 80%;
    margin: 0 auto;
  }

  .carousel-track {
    display: flex;
    transition: transform 0.5s ease;
  }

  .carousel-page {
    min-width: 100%;
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
    justify-items: center;
  }

  .carousel-card {
    border: 1px solid #897157;
    border-radius: 12px;
    padding: 1.5rem;
    background: #fff;
    max-width: 300px;
  }

  @media (min-width: 992px) {
    .carousel-page {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  .stars {
    margin-bottom: 0.75rem;
  }

  .star {
    font-size: 1.5rem;
    color: #897157;
  }

  .controls {
    display: flex;
    justify-content: space-between;
    margin-top: 1rem;
  }

  .control-btn {
	cursor: pointer;
  }

  @media (max-width: 576px) {
	.mobile-width-full {
		width: 100% !important;
	}
  }
</style>
