// 1. 'type' kiyana eka explicitly danna one Request saha Response walata
import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
// 2. TypeScript aluth versions wala relative paths walata extension eka aniwarya karanawa (.js kiyala danna)
import pool from '../config/db.js'; 

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (userId: string) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET as string, {
        expiresIn: '1d',
    });
};

// ==========================================
// 1. Google Login / Signup Logic
// ==========================================
export const googleAuth = async (req: Request, res: Response): Promise<void> => {
    try {
        const { googleToken } = req.body;

        const ticket = await googleClient.verifyIdToken({
            idToken: googleToken,
            // 3. process.env variables undefined wenna puluwan nisa, meka string ekak kiyala TS ekata kiyanna 'as string' kiyala danawa
            audience: process.env.GOOGLE_CLIENT_ID as string, 
        });

        // 4. Uda error eka hadapu gaman pahala getPayload() error eka auto fix wenawa
        const payload = ticket.getPayload();
        
        if (!payload || !payload.email) {
            res.status(400).json({ message: "Invalid Google Token" });
            return;
        }

        const { email } = payload;

        // DB eke me user inawada kiyala check karanawa
        const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        let user = userCheck.rows[0];

        // User nathnam, aluth user kenek hadanawa (Password nathiwa)
        if (!user) {
            const newUser = await pool.query(
                'INSERT INTO users (email, provider) VALUES ($1, $2) RETURNING *',
                [email, 'google']
            );
            user = newUser.rows[0];
        }

        // Apige system eke JWT eka hadanawa
        const token = generateToken(user.id);

        // Token eka HttpOnly cookie ekak widihata yawanawa (XSS attacks walin berenna)
        res.cookie('auth_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // Production ekenam HTTPS witharai
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000 // Dawasai
        });

        res.status(200).json({ message: "Google Login Successful", user: { id: user.id, email: user.email } });

    } catch (error) {
        console.error("Google Auth Error:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

// ==========================================
// 2. Normal Registration Logic
// ==========================================
export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            res.status(400).json({ message: "Email eka kalinma use karala thiyenne" });
            return;
        }

        // Password eka hash kirima (Salt rounds 10)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await pool.query(
            'INSERT INTO users (email, password, provider) VALUES ($1, $2, $3) RETURNING id, email',
            [email, hashedPassword, 'local']
        );

        res.status(201).json({ message: "User successfully registered!" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// ==========================================
// 3. Normal Email/Password Login Logic
// ==========================================
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        // DB eken user wa hoyanawa
        const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        const user = userCheck.rows[0];

        // User nathnam hari, password ekak nathnam hari (Google eken apu kenek nam)
        if (!user || !user.password) {
            res.status(400).json({ message: "Email eka hari password eka hari waradi" });
            return;
        }

        // Password eka match wenawada balanawa
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            res.status(400).json({ message: "Email eka hari password eka hari waradi" });
            return;
        }

        // Okkoma hari nam JWT token eka hadala cookie eken yawanawa
        const token = generateToken(user.id);
        res.cookie('auth_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000
        });

        res.status(200).json({ message: "Login Successful!", user: { id: user.id, email: user.email } });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};