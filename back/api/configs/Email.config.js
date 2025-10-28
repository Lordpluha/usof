import nodemailer from 'nodemailer'

import { SMTP_HOST, SMTP_PASS, SMTP_PORT, SMTP_USER } from '../config.js'

class EmailConfigClass {
  EmailTransporter
  constructor() {
    this.EmailTransporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS
      }
    })
  }

  from = `"USOF Support" <support@usof.com>`
}

export const EmailConfig = new EmailConfigClass()
