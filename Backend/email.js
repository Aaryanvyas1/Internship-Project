const nodemailer = require('nodemailer');


async function setupEtherealTransporter() {

  let testAccount = await nodemailer.createTestAccount();


  let transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
  return transporter;
}


const sendWelcomeEmail = async (email, code) => {
  try {
    const transporter = await setupEtherealTransporter();

    const emailData = {
      to: email,
      from: '"Alignbox Chat" <no-reply@alignbox.com>',
      subject: 'Your Alignbox Chat Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; text-align: center; color: #333;">
          <h2>Welcome to Alignbox Chat!</h2>
          <p>Thank you for joining. Here is your one-time verification code:</p>
          <p style="font-size: 24px; font-weight: bold; letter-spacing: 5px; background: #f0f0f0; padding: 10px 20px; border-radius: 5px; display: inline-block;">
            ${code}
          </p>
          <p>Please use this code to verify your account in the app.</p>
        </div>
      `
    };

 
    let info = await transporter.sendMail(emailData);

    console.log('--- EMAIL SENT (ETHEREAL) ---');
    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    console.log('-----------------------------');

  } catch (error) {
    console.error('Email sending error:', error);
  }
};

module.exports = { sendWelcomeEmail };