const IPAY88_PAYMENT_METHOD_LABELS: Record<string, string> = {
    // E-wallets
    '2': 'UnionPay',
    '210': 'Boost Wallet Online',
    '523': 'GrabPay',
    '538': "Touch 'n Go eWallet",
    '801': 'ShopeePay',

    // FPX banks
    '103': 'FPX Affin Bank',
    '8': 'FPX ALB (Alliance Bank)',
    '10': 'FPX Ambank',
    '134': 'FPX BIMB (Bank Islam)',
    '102': 'FPX BRakyat (Bank Rakyat)',
    '124': 'FPX BSN',
    '20': 'FPX CIMB',
    '15': 'FPX HLB (Hong Leong Bank)',
    '198': 'FPX HSBC',
    '199': 'FPX KFH (Kuwait Finance House)',
    '6': 'FPX M2U (Maybank2U)',
    '166': 'FPX Muamalat',
    '167': 'FPX OCBC',
    '31': 'FPX PBB (Public Bank)',
    '14': 'FPX RHB',
    '168': 'FPX SCB (Standard Chartered Bank)',
    '152': 'FPX UOB'
};

export function resolvePaymentMethodName(paymentMethod: string | number | null | undefined): string {
    if (paymentMethod === null || paymentMethod === undefined) {
        return '';
    }

    const paymentMethodKey = String(paymentMethod).trim();
    if (!paymentMethodKey) {
        return '';
    }

    return IPAY88_PAYMENT_METHOD_LABELS[paymentMethodKey] ?? paymentMethodKey;
}

