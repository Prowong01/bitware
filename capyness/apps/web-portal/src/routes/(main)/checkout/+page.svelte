<script lang="ts">
    // variables
    const { data } = $props();
    const client = data.client;
    const packageData = data.packageData;

    // form state
    let name = $state(client.name || "");
    let email = $state(client.email || "");
    let phoneNumber = $state(client.phoneNumber || "");
    let paymentMethod = $state("boost"); // default to Boost
    let fpxBank = $state("");
    let error = $state("");

    // payment methods structure
    const paymentMethods = {
        unionpay: {
            name: "UnionPay",
            paymentId: 2
        },
        boost: {
            name: "Boost Wallet Online",
            paymentId: 210
        },
        grabpay: {
            name: "GrabPay",
            paymentId: 523
        },
        tng: {
            name: "Touch 'n Go eWallet",
            paymentId: 538
        },
        shopeepay: {
            name: "ShopeePay",
            paymentId: 801
        },
        fpx: {
            banks: [
                { name: "FPX Affin Bank", paymentId: 103 },
                { name: "FPX ALB (Alliance Bank)", paymentId: 8 },
                { name: "FPX Ambank", paymentId: 10 },
                { name: "FPX BIMB (Bank Islam)", paymentId: 134 },
                { name: "FPX BRakyat (Bank Rakyat)", paymentId: 102 },
                { name: "FPX BSN", paymentId: 124 },
                { name: "FPX CIMB", paymentId: 20 },
                { name: "FPX HLB (Hong Leong Bank)", paymentId: 15 },
                { name: "FPX HSBC", paymentId: 198 },
                { name: "FPX KFH (Kuwait Finance House)", paymentId: 199 },
                { name: "FPX M2U (Maybank2U)", paymentId: 6 },
                { name: "FPX Muamalat", paymentId: 166 },
                { name: "FPX OCBC", paymentId: 167 },
                { name: "FPX PBB (Public Bank)", paymentId: 31 },
                { name: "FPX RHB", paymentId: 14 },
                { name: "FPX SCB (Standard Chartered Bank)", paymentId: 168 },
                { name: "FPX UOB", paymentId: 152 }
            ]
        }
    };

    // main payment method options
    const paymentOptions = [
        { value: "unionpay", label: paymentMethods.unionpay.name },
        { value: "boost", label: paymentMethods.boost.name },
        { value: "grabpay", label: paymentMethods.grabpay.name },
        { value: "tng", label: paymentMethods.tng.name },
        { value: "shopeepay", label: paymentMethods.shopeepay.name },
        { value: "fpx", label: "FPX Online Banking" }
    ];

    // Get the actual payment ID to submit
    const actualPaymentId = $derived(
        paymentMethod === "fpx" 
            ? fpxBank
            : (paymentMethod === "unionpay"
                ? paymentMethods.unionpay.paymentId.toString()
                : paymentMethod === "boost" 
                    ? paymentMethods.boost.paymentId.toString()
                    : paymentMethod === "grabpay"
                        ? paymentMethods.grabpay.paymentId.toString()
                        : paymentMethod === "tng"
                            ? paymentMethods.tng.paymentId.toString()
                            : paymentMethod === "shopeepay"
                                ? paymentMethods.shopeepay.paymentId.toString()
                                : "")
    );

    // Form validation will be handled by HTML5 validation and server-side validation
</script>

<div class="flex justify-center">
    <div class="px-4 md:px-32 lg:px-[10vw] w-full max-w-none">
        <!-- Header -->
        <div class="flex flex-col mb-6 md:mb-8">
            <h1 class="text-2xl md:text-3xl font-bold text-primary text-center mb-2">Checkout</h1>
            <p class="text-sm md:text-base italic text-primary-light text-center">Complete your purchase</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8 mb-8">
            <!-- Package Information -->
            <div class="order-2 lg:order-1">
                <div class="bg-white border border-primary rounded-xl p-4 md:p-6">
                    <h2 class="text-xl md:text-2xl font-bold mb-3 md:mb-4">Package Details</h2>

                    <div class="space-y-3">
                        <div>
                            <h3 class="text-lg md:text-xl font-semibold text-primary">{packageData.name}</h3>
                            {#if packageData.description}
                                <p class="text-sm md:text-base text-primary-lighter mt-1">{packageData.description}</p>
                            {/if}
                        </div>

                        <div class="flex flex-col gap-1 md:flex-row md:justify-between md:items-end py-2 border-b border-primary-lighter">
                            <span class="text-sm md:text-lg text-primary-light">Sessions:</span>
                            <span class="text-base md:text-lg font-semibold">{packageData.sessionCount}</span>
                        </div>

                        <div class="flex flex-col gap-1 md:flex-row md:justify-between md:items-end py-2">
                            <span class="text-sm md:text-lg text-primary-light">Price per session:</span>
                            <span class="text-base md:text-lg font-semibold">RM {packageData.pricePerSession}</span>
                        </div>

                        <div class="flex flex-col gap-1 md:flex-row md:justify-between md:items-end py-3 md:py-4 border-t border-primary-lighter mt-2">
                            <span class="text-base md:text-xl font-bold">Total Price:</span>
                            <div class="md:text-right">
                                {#if packageData.originalPrice && packageData.originalPrice !== packageData.price}
                                    <div class="text-sm md:text-base text-gray-400 line-through">RM {packageData.originalPrice}</div>
                                    <div class="text-xl md:text-2xl font-bold text-primary">RM {packageData.price}</div>
                                {:else}
                                    <div class="text-xl md:text-2xl font-bold text-primary">RM {packageData.price}</div>
                                {/if}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Payment Form -->
            <div class="order-1 lg:order-2">
                <div class="bg-white border border-primary rounded-xl p-4 md:p-6">
                    <h2 class="text-xl md:text-2xl font-bold mb-4 md:mb-6">Payment Information</h2>

                    <form method="POST" action="/pay" class="space-y-4">
                        <!-- Hidden fields for payment data -->
                        <input type="hidden" name="amount" value={packageData.price} />
                        <input type="hidden" name="packageId" value={packageData.id} />
                        <input type="hidden" name="paymentMethod" value={actualPaymentId} />

                        <!-- Name -->
                        <div>
                            <label for="name" class="block text-sm md:text-base font-semibold mb-1 md:mb-2">
                                Name <span class="text-red-600">*</span>
                            </label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                bind:value={name}
                                class="w-full px-4 py-3 md:py-4 border border-primary rounded-lg text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-primary-light"
                                required
                            />
                        </div>

                        <!-- Email -->
                        <div>
                            <label for="email" class="block text-sm md:text-base font-semibold mb-1 md:mb-2">
                                Email <span class="text-red-600">*</span>
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                bind:value={email}
                                class="w-full px-4 py-3 md:py-4 border border-primary rounded-lg text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-primary-light"
                                required
                            />
                        </div>

                        <!-- Contact Number -->
                        <div>
                            <label for="phoneNumber" class="block text-sm md:text-base font-semibold mb-1 md:mb-2">
                                Contact Number <span class="text-red-600">*</span>
                            </label>
                            <input
                                type="tel"
                                id="phoneNumber"
                                name="phoneNumber"
                                bind:value={phoneNumber}
                                placeholder="+60123456789"
                                class="w-full px-4 py-3 md:py-4 border border-primary rounded-lg text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-primary-light"
                                required
                            />
                        </div>

                        <!-- Payment Method -->
                        <div>
                            <label for="paymentMethod" class="block text-sm md:text-base font-semibold mb-1 md:mb-2">
                                Payment Method <span class="text-red-600">*</span>
                            </label>
                            <select
                                id="paymentMethod"
                                name="paymentMethod"
                                bind:value={paymentMethod}
                                class="w-full px-4 py-3 md:py-4 border border-primary rounded-lg text-sm md:text-base bg-white appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-light"
                                required
                            >
                                {#each paymentOptions as option}
                                    <option value={option.value}>{option.label}</option>
                                {/each}
                            </select>
                        </div>

                        <!-- FPX Bank Selection (conditional) -->
                        {#if paymentMethod === "fpx"}
                            <div>
                                <label for="fpxBank" class="block text-sm md:text-base font-semibold mb-1 md:mb-2">
                                    Select Bank <span class="text-red-600">*</span>
                                </label>
                                <select
                                    id="fpxBank"
                                    name="fpxBank"
                                    bind:value={fpxBank}
                                    class="w-full px-4 py-3 md:py-4 border border-primary rounded-lg text-sm md:text-base bg-white appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-light"
                                    required
                                >
                                    <option value="">-- Select Bank --</option>
                                    {#each paymentMethods.fpx.banks as bank}
                                        <option value={bank.paymentId.toString()}>{bank.name}</option>
                                    {/each}
                                </select>
                            </div>
                        {/if}

                        <!-- Error Message -->
                        {#if error}
                            <div class="text-red-600 text-sm md:text-base font-semibold bg-red-50 border border-red-200 rounded-lg p-3 md:p-4">
                                {error}
                            </div>
                        {/if}

                        <!-- Submit Button -->
                        <div class="pt-3 md:pt-4">
                            <button
                                type="submit"
                                class="w-full bg-primary-lighter text-white border border-primary rounded-2xl py-3 md:py-4 px-6 font-bold text-base md:text-lg hover:bg-primary-light transition-all disabled:opacity-50"
                            >
                                Proceed to Payment
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</div>

<style>
    /* Space-y utilities for form spacing */
    .space-y-3 > * + * {
        margin-top: 0.75rem;
    }

    .space-y-4 > * + * {
        margin-top: 1rem;
    }
</style>
