import { db } from "..";
import { users, therapists, packages, type Therapist, type User, type Package, sessionTypes, type SessionType } from "../schema";
import { count, sql } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import bcrypt from 'bcrypt';
import { Role } from "../models/enum";

export async function seedSuperAdmin() {
    const superAdminCount = await db.select({ count: count() }).from(users).where(sql`${users.role} = ${Role.SUPERADMIN}`).execute();

    if (superAdminCount.length > 0 && superAdminCount[0].count > 0) {
        return ;
    }

    const newSuperAdmin: User = {
        id: uuid(),
        fullName: "Super Admin",
        email: "superadmin@capynesspsychology.com",
        phoneNumber: "+60123456789",
        password: await bcrypt.hash("Becapy2024", 10),
        role: Role.SUPERADMIN,
        code: '',
        isSubUser: false,
        parentUserId: null,
        isEmailVerified: true,
        emailVerificationCode: null,
        emailVerificationCodeExpiresAt: null,
        passwordResetCode: null,
        passwordResetCodeExpiresAt: null,
        bukkuContactId: null,
        createdAt: new Date(),
        modifiedAt: new Date(),
        isDeleted: false,
        deletedAt: null
    }

    await db.insert(users).values(newSuperAdmin).execute();
}

export async function seedTherapists() {
    const therapistCount = await db.select({ count: count() }).from(users).where(sql`${users.role} = ${Role.THERAPIST}`).execute();

    if (therapistCount.length > 0 && therapistCount[0].count > 0) {
        return;
    }

    const newTherapists: User[] = [
        {
            id: uuid(),
            fullName: "Clara Ng",
            email: "clara@capynesspsychology.com",
            phoneNumber: "+60123456780",
            password: await bcrypt.hash("Becapy2024", 10),
            role: Role.THERAPIST,
            code: '',
            isSubUser: false,
            parentUserId: null,
            isEmailVerified: true,
            emailVerificationCode: null,
            emailVerificationCodeExpiresAt: null,
            passwordResetCode: null,
            passwordResetCodeExpiresAt: null,
            bukkuContactId: null,
            createdAt: new Date(),
            modifiedAt: new Date(),
            isDeleted: false,
            deletedAt: null
        },
        {
            id: uuid(),
            fullName: "Hui Tzi",
            email: "huitzi@capynesspsychology.com",
            phoneNumber: "+60123456781",
            password: await bcrypt.hash("Becapy2024", 10),
            role: Role.THERAPIST,
            code: '',
            isSubUser: false,
            parentUserId: null,
            isEmailVerified: true,
            emailVerificationCode: null,
            emailVerificationCodeExpiresAt: null,
            passwordResetCode: null,
            passwordResetCodeExpiresAt: null,
            bukkuContactId: null,
            createdAt: new Date(),
            modifiedAt: new Date(),
            isDeleted: false,
            deletedAt: null
        },
        {
            id: uuid(),
            fullName: " Mavis Phua",
            email: "mavis@capynesspsychology.com",
            phoneNumber: "+60123456782",
            password: await bcrypt.hash("Becapy2024", 10),
            role: Role.THERAPIST,
            code: '',
            isSubUser: false,
            parentUserId: null,
            isEmailVerified: true,
            emailVerificationCode: null,
            emailVerificationCodeExpiresAt: null,
            passwordResetCode: null,
            passwordResetCodeExpiresAt: null,
            bukkuContactId: null,
            createdAt: new Date(),
            modifiedAt: new Date(),
            isDeleted: false,
            deletedAt: null
        }
    ];

    const therapistDetails: Therapist[] = [
        {
            id: uuid(),
            userId: newTherapists[0].id,
            imageURL: "/images/therapists/clara.png",
            introduction1: "As a dedicated clinical psychologist, Clara brings a wealth of expertise and passion to her practice. She worked across various settings, including private centres, child centre, medical clinic, and NGO. Her commitment to an integrated approach ensures a comprehensive and tailored treatment experience for each client. Clara also work with children, adolescents, young adults as well as older adults. Her areas of focus are anxiety, depression, interpersonal issues, sleep difficulties, OCD, trauma and family issues.",
            introduction2: "Beyond her clinical work, she is deeply passionate about mental health advocacy. Clara has been conducting mental health screenings, delivering engaging talks, and facilitating mental health workshops. Her collaborations extend to corporate entities, organisations, and other centres, where she shares insights and strategies for enhancing mental well-being in the workplace and community. One of the key aspects of her talks is the ability to distil complex psychological concepts into understandable and relatable information, such as using real-world examples to illustrate the importance of mental health in our daily lives. Her aim is to engage the audience and encourage open discussions about mental health.",
            introduction3: "Together, we can embark on a journey of healing, growth, and empowerment, cultivating positive change that resonates both in the therapeutic space and beyond.",
            professionalQualifications: "Bachelor of Psychological Science (Monash University),Master of Clinical Psychology (UCSI University)",
            professionalAffiliation: "MSCP (CP1-0503) – Malaysian Society of Clinical Psychology,MAHPC(CP)00373 – Malaysian Allied Health Professions Council,Ministry of Health Malaysia",
            languages: "Mandarin, English, Cantonese"
        },
        {
            id: uuid(),
            userId: newTherapists[1].id,
            imageURL: "/images/therapists/tzi.png",
            introduction1: "Hui Tzi is a registered Clinical Psychologist under the Malaysian Allied Health Professions Council (MAHPC) & a full member of the Malaysian Society of Clinical Psychology (MSCP) with a Master of Clinical Psychology.",
            introduction2: "She has experience working with underprivileged communities, children, adolescents, and young adults across hospital settings, private centres, and NGOs. Her professional interests include psychological assessments for neurodevelopmental disorders such as ADHD, autism spectrum disorder, and specific learning disorders. She has worked with individuals with anxiety, depression, bipolar & chronic pain.",
            introduction3: "Hui Tzi takes an objective-oriented approach, primarily applying Cognitive Behavioural Therapy (CBT) to support clients in achieving meaningful change. Outside of her profession, Hui Tzi enjoys cafe hopping, shopping, and spending time with her loved ones!",
            professionalQualifications: "Bachelor of Psychology (HONS) (HELP University),Master of Clinical Psychology (UCSI University)",
            professionalAffiliation: "MSCP (CP1-0544) – Malaysian Society of Clinical Psychology,MAHPC(CP)00371 – Malaysian Allied Health Professions Council,Ministry of Health Malaysia",
            languages: "English, Mandarin (conversational)"
        },
        {
            id: uuid(),
            userId: newTherapists[2].id,
            imageURL: "/images/therapists/mavis.png",
            introduction1: "I am Mavis Phua, a clinical psychologist and an advocate for bringing psychology into everyday life and the workplace. To me, psychology is more than a profession—it is a way of understanding people, connecting with them, and walking alongside them through life's ups and downs.",
            introduction2: "Trained in psychotherapy and clinical assessment, I provide psychological evaluations, diagnostic insights, and one-on-one therapy for a wide range of concerns, including emotional distress, attention and focus issues, self-awareness, and personality exploration. My core approach is Cognitive Behavioral Therapy (CBT), complemented with Dialectical Behavior Therapy (DBT) skills such as emotion regulation, mindfulness, and interpersonal effectiveness.",
            introduction3: "I work with clients across different life stages—children, adolescents, parents, couples, and adults—supporting those experiencing anxiety, stress, burnout, relationship conflicts, and self-worth issues, as well as individuals navigating life transitions. In the therapy room, I believe genuine listening and understanding are the foundation for change, and I strive to create a space where every person feels seen, respected, and supported.",
            professionalQualifications: "Bachelor of Psychological Science (Monash University),Master of Clinical Psychology (UCSI University)",
            professionalAffiliation: "Registered Clinical Psychologist (CP5-0063),HRDC Accredited Trainer",
            languages: "Mandarin, English"
        }
    ]

    await db.insert(users).values(newTherapists).execute();
    await db.insert(therapists).values(therapistDetails).execute();
}

export async function seedSessionTypesAndPackages() {
    const sessionTypeCount = await db.select({ count: count() }).from(sessionTypes).execute();
    if (sessionTypeCount.length > 0 && sessionTypeCount[0].count > 0) {
        return;
    }

    const newSessionTypes: SessionType[] = [
        {
            id: uuid(),
            name: "Individual Therapy",
            description: "A safe and supportive space just for you. In individual therapy, we focus on your personal journey—whether it's managing stress, overcoming anxiety, working through depression, or exploring self-growth. Together, we'll identify patterns, build coping skills, and find healthier ways to navigate life's challenges.",
            isActive: true,
            isOnline: true,
            isInPerson: true,
            isPurchaseable: true,
            sequence: 4
        },
        {
            id: uuid(),
            name: "Assessment",
            description: "We offer assessments for both adults and children to better understand emotional, behavioral, and developmental needs. Whether it's stress, anxiety, or depression in adults, or learning difficulties, ADHD, or autism concerns in children, our assessments provide clear insights and tailored recommendations for support and growth.",
            isActive: true,
            isOnline: true,
            isInPerson: true,
            isPurchaseable: true,
            sequence: 1
        },
        {
            id: uuid(),
            name: "Child Therapy",
            description: "Every child deserves to feel understood and supported. Child therapy helps children express their feelings, manage big emotions, and develop healthy coping skills in a safe environment. Through age-appropriate approaches, we work with both the child and parents to support emotional well-being, improve behavior, and encourage positive growth.",
            isActive: true,
            isOnline: false,
            isInPerson: true,
            isPurchaseable: true,
            sequence: 2
        },
        {
            id: uuid(),
            name: "Couples Therapy",
            description: "Relationships can be deeply rewarding, but they also come with challenges. Couple therapy provides a space for both partners to express themselves, improve communication, rebuild trust, and strengthen emotional connection. Whether you're navigating conflict, life transitions, or wanting to deepen your bond, therapy can guide you toward a healthier and more fulfilling relationship.",
            isActive: true,
            isOnline: false,
            isInPerson: true,
            isPurchaseable: true,
            sequence: 3
        },
        {
            id: uuid(),
            name: "Mental Health Screening",
            description: "A brief assessment to help you understand your current mental well-being. This free screening provides valuable insights into your emotional health and can guide you toward appropriate support if needed.",
            isActive: true,
            isOnline: false,
            isInPerson: true,
            isPurchaseable: true,
            sequence: 5
        },
        {
            id: uuid(),
            name: "Workshop",
            description: null,
            isActive: true,
            isOnline: false,
            isInPerson: false,
            isPurchaseable: false,
            sequence: 0
        },
        {
            id: uuid(),
            name: "Corporate Training",
            description: null,
            isActive: true,
            isOnline: false,
            isInPerson: false,
            isPurchaseable: false,
            sequence: 0
        }
    ];

    await db.insert(sessionTypes).values(newSessionTypes).execute();

    const packageCount = await db.select({ count: count() }).from(packages).execute();
    if (packageCount.length > 0 && packageCount[0].count > 0) {
        return;
    }

    const newPackages: Package[] =[
        {
            id: uuid(),
            name: "First trial",
            description: null,
            originalPrice: "238",
            price: "238",
            pricePerSession: "238",
            sessionTypeId: newSessionTypes[0].id,
            sessionCount: 1,
            isFeatured: true,
            isSingleSession: false,
            isFirstTrial: true,
            isBestValue: false,
            isPackageDeal: false,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "Mental Health Screening",
            description: null,
            originalPrice: "0",
            price: "0",
            pricePerSession: "0",
            sessionTypeId: newSessionTypes[4].id, // Mental Health Screening session type
            sessionCount: 1,
            isFeatured: false,
            isSingleSession: false,
            isFirstTrial: false,
            isBestValue: false,
            isPackageDeal: false,
            isMentalHealthScreening: true
        },
        {
            id: uuid(),
            name: "3 Sessions",
            description: "+ FREE 1",
            originalPrice: "1120",
            price: "980",
            pricePerSession: "245",
            sessionTypeId: newSessionTypes[0].id,
            sessionCount: 4,
            isFeatured: true,
            isSingleSession: false,
            isFirstTrial: false,
            isBestValue: false,
            isPackageDeal: true,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "4 Sessions",
            description: "+ FREE 2",
            originalPrice: "1680",
            price: "1200",
            pricePerSession: "200",
            sessionTypeId: newSessionTypes[0].id,
            sessionCount: 6,
            isFeatured: true,
            isSingleSession: false,
            isFirstTrial: false,
            isBestValue: true,
            isPackageDeal: true,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "5 Sessions",
            description: "+ FREE 3",
            originalPrice: "2240",
            price: "1520",
            pricePerSession: "190",
            sessionTypeId: newSessionTypes[0].id,
            sessionCount: 8,
            isFeatured: false,
            isSingleSession: false,
            isFirstTrial: false,
            isBestValue: false,
            isPackageDeal: true,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "One Session",
            description: "(ala carte)",
            originalPrice: "280",
            price: "280",
            pricePerSession: "280",
            sessionTypeId: newSessionTypes[0].id,
            sessionCount: 1,
            isFeatured: true,
            isSingleSession: true,
            isFirstTrial: false,
            isBestValue: false,
            isPackageDeal: false,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "Emotional Assessment",
            description: null,
            originalPrice: "450",
            price: "450",
            pricePerSession: "450",
            sessionTypeId: newSessionTypes[1].id,
            sessionCount: 1,
            isFeatured: false,
            isSingleSession: false,
            isFirstTrial: false,
            isBestValue: false,
            isPackageDeal: false,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "First Trial",
            description: null,
            originalPrice: "280",
            price: "280",
            pricePerSession: "280",
            sessionTypeId: newSessionTypes[2].id,
            sessionCount: 1,
            isFeatured: false,
            isSingleSession: false,
            isFirstTrial: true,
            isBestValue: false,
            isPackageDeal: false,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "One Session",
            description: "(ala carte)",
            originalPrice: "350",
            price: "350",
            pricePerSession: "350",
            sessionTypeId: newSessionTypes[2].id,
            sessionCount: 1,
            isFeatured: false,
            isSingleSession: true,
            isFirstTrial: false,
            isBestValue: false,
            isPackageDeal: false,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "4 Sessions",
            description: "+ FREE 2",
            originalPrice: "2100",
            price: "1728",
            pricePerSession: "288",
            sessionTypeId: newSessionTypes[2].id,
            sessionCount: 6,
            isFeatured: false,
            isSingleSession: false,
            isFirstTrial: false,
            isBestValue: false,
            isPackageDeal: true,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "6 Sessions",
            description: "+ FREE 4",
            originalPrice: "3500",
            price: "2500",
            pricePerSession: "250",
            sessionTypeId: newSessionTypes[2].id,
            sessionCount: 10,
            isFeatured: false,
            isSingleSession: false,
            isFirstTrial: false,
            isBestValue: false,
            isPackageDeal: true,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "One Session",
            description: "(ala carte)",
            originalPrice: "350",
            price: "350",
            pricePerSession: "350",
            sessionTypeId: newSessionTypes[3].id,
            sessionCount: 1,
            isFeatured: false,
            isSingleSession: true,
            isFirstTrial: false,
            isBestValue: false,
            isPackageDeal: false,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "3 Sessions",
            description: "+ FREE 1",
            originalPrice: "1400",
            price: "1200",
            pricePerSession: "300",
            sessionTypeId: newSessionTypes[3].id,
            sessionCount: 4,
            isFeatured: false,
            isSingleSession: false,
            isFirstTrial: false,
            isBestValue: false,
            isPackageDeal: true,
            isMentalHealthScreening: false
        },
        {
            id: uuid(),
            name: "4 Sessions",
            description: "+ FREE 2",
            originalPrice: "2100",
            price: "1680",
            pricePerSession: "280",
            sessionTypeId: newSessionTypes[3].id,
            sessionCount: 6,
            isFeatured: false,
            isSingleSession: false,
            isFirstTrial: false,
            isBestValue: false,
            isPackageDeal: true,
            isMentalHealthScreening: false
        },
    ];

    await db.insert(packages).values(newPackages).execute();
}

export const GUEST_SYSTEM_USER_ID = 'GUEST-SYSTEM-USER';

export async function seedGuestUser() {
    const guestUserCount = await db.select({ count: count() }).from(users).where(sql`${users.id} = ${GUEST_SYSTEM_USER_ID}`).execute();

    if (guestUserCount.length > 0 && guestUserCount[0].count > 0) {
        return;
    }

    const guestUser: User = {
        id: GUEST_SYSTEM_USER_ID,
        fullName: "Guest",
        email: "guest@capynesspsychology.com",
        phoneNumber: null,
        password: await bcrypt.hash(uuid(), 10), // Random unusable password
        role: Role.USER,
        code: '',
        isSubUser: false,
        parentUserId: null,
        isEmailVerified: true,
        emailVerificationCode: null,
        emailVerificationCodeExpiresAt: null,
        passwordResetCode: null,
        passwordResetCodeExpiresAt: null,
        bukkuContactId: null,
        createdAt: new Date(),
        modifiedAt: new Date(),
        isDeleted: false,
        deletedAt: null
    };

    await db.insert(users).values(guestUser).execute();
    console.log("Guest system user seeded successfully!");
}

export async function seedData() {
    await seedSuperAdmin();
    await seedTherapists();
    await seedSessionTypesAndPackages();
    await seedGuestUser();
    console.log("Seeding completed successfully!");
}