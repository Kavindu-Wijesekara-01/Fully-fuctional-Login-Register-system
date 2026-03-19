import { z } from 'zod';

// Register wena user ge data validate karana schema eka
export const registerSchema = z.object({
    email: z.string().email("Hari email address ekak danna one"),
    password: z.string().min(8, "Password eke aduma tharame characters 8k wath thiyenna one")
});

// Login wena user ge data validate karana schema eka
export const loginSchema = z.object({
    email: z.string().email("Hari email address ekak danna one"),
    password: z.string().min(1, "Password eka aniwaryayen athulath karanna one")
});