import { Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import {
  FRONTEND_URL,
  SMTP_CONFIG,
  MAIL_CONFIG,
} from 'src/config/app/application.config';
import { SupportRequest, VendorRequest } from 'src/modules/entities';

const config = {
  smtp: {
    host: SMTP_CONFIG.host,
    port: SMTP_CONFIG.port,
    auth: {
      user: SMTP_CONFIG.username,
      pass: SMTP_CONFIG.password,
    },
  },
  frontendUrl: FRONTEND_URL,
};
export const transporter = nodemailer.createTransport(
  config.smtp as nodemailer.TransportOptions,
);

export const sendMail = (data: {
  to: string;
  from?: string;
  subject: string;
  html: string;
  cc?: string;
}) => {
  data.to = MAIL_CONFIG.testToEmail; //data.to ??
  data.cc = data.cc ?? MAIL_CONFIG.testToEmail;
  data.from = data.from ?? MAIL_CONFIG.fromEmail;
  try {
    return new Promise(async (resolve) => {
      try {
        const res = await transporter.sendMail(data);
        resolve(res);
      } catch (e) {
        console.log('rererdfsdfasdfasf');
      }
    });
  } catch (e) {
    Logger.debug(e);
    return 'Mail could not be sent';
  }
};

export const sendResetPasswordLink = (data: {
  email: string;
  token: string;
}) => {
  sendMail({
    to: data.email,
    subject: 'Reset Password',
    html: `
            <p>Reset your password using below link <br><br> <a href="${
              config.frontendUrl +
              '/api/v1/auth/verify-reset-password-link?tokent=' +
              data.token
            }">Click here</a></p>
        `,
  });
};

export const sendVerificationLinkMail = (data: {
  email: string;
  token: string;
}) => {
  sendMail({
    to: data.email,
    subject: 'Verify Account',
    html: `
        <p>Verify your account using below link <br><br> <a href="${
          config.frontendUrl + '/verify-email?token=' + data.token
        }">Click here</a></p>
            `,
  });
};

export const sendVendorRequestEmailToAdmin = (vendor: VendorRequest) => {
  sendMail({
    to: MAIL_CONFIG.adminEmail,
    subject: 'Vendor Request',
    html: `
        <p>Please find below details <br><br>
          Name: ${vendor.name} <br>
          Email: ${vendor.email} <br>
          Country Code: ${vendor.countryCode} <br>
          Contact Number: ${vendor.contactNumber} <br>
          Description: ${vendor.description} <br>
          Website: ${vendor.website} <br>
          Business Industry: ${vendor.businessIndustry} <br>
        </p>
          `,
  });
};

export const sendSupportRequestEmailToAdmin = (request: SupportRequest) => {
  sendMail({
    to: MAIL_CONFIG.adminEmail,
    subject: 'Support Request',
    html: `
        <p>Please find below details <br><br>
          Email: ${request.email} <br>
          Subject: ${request.subject} <br>
          Query: ${request.query} <br>
        </p>
          `,
  });
};
