import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({

    service: "gmail",

    auth: {

        user: process.env.EMAIL_USER,

        pass: process.env.EMAIL_PASS

    }

});

export async function sendOTPEmail(

    email: string,

    name: string,

    otp: string

) {

    await transporter.sendMail({

        from: process.env.EMAIL_USER,

        to: email,

        subject: "My Haajri Password Reset OTP",

        html: `
            <h2>Hello ${name}</h2>

            <p>Your OTP is</p>

            <h1>${otp}</h1>

            <p>Valid for 10 minutes.</p>

            <p>If you didn't request this,
            ignore this email.</p>
        `

    });

}