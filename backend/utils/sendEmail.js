const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // 1. Create a transporter using your SMTP credentials from the .env file
  const transporter = nodemailer.createTransport({
    // host: process.env.EMAIL_HOST,
    // port: process.env.EMAIL_PORT,
    // secure: true, // true for 465, false for other ports like 587
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // 2. Define the email payload (Who it is from, to, subject, and the body)
  const message = {
    from: `${process.env.EMAIL_FROM}`,
    to: options.email,
    subject: options.subject,
    text: options.message, // Plain text version
    html: options.htmlMessage, // HTML formatted version (optional but looks professional)
  };

  // 3. Send the email
  const info = await transporter.sendMail(message);
  console.log('Message sent: %s', info.messageId);
};

module.exports = sendEmail;