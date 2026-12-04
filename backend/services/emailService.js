import "dotenv/config";
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

const getTransporter = () => nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

/**
 * Send an email
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - Email content in HTML
 */
export const sendEmail = async (to, subject, html) => {
    const transporter = getTransporter();
    const mailOptions = {
        from: `"Cellule Procédures" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html,
    };

    return transporter.sendMail(mailOptions);
};

/**
 * Verify email transport configuration
 */
export const verifyEmailTransport = async () => {
    const transporter = getTransporter();
    return transporter.verify();
};
