/**
 * Utility to generate and simulate Email and WhatsApp notifications.
 * It produces styled text payloads that the frontend can display as a "Message Center"
 * or "Notification Panel" to demonstrate real integration.
 */

const generateEmailTemplate = (patientName, doctorName, date, timeSlot, action = 'booking') => {
  const actions = {
    booking: {
      subject: `Appointment Confirmed - AuraClinic`,
      title: `Your Appointment is Confirmed!`,
      body: `Dear ${patientName}, your appointment with Dr. ${doctorName} has been scheduled successfully.`
    },
    reschedule: {
      subject: `Appointment Rescheduled - AuraClinic`,
      title: `Your Appointment has been Rescheduled`,
      body: `Dear ${patientName}, your appointment with Dr. ${doctorName} has been successfully rescheduled.`
    },
    cancellation: {
      subject: `Appointment Cancelled - AuraClinic`,
      title: `Your Appointment is Cancelled`,
      body: `Dear ${patientName}, your appointment with Dr. ${doctorName} has been cancelled.`
    }
  };

  const payload = actions[action] || actions.booking;

  return {
    subject: payload.subject,
    recipient: patientName,
    channel: "email",
    html: `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; padding: 20px; background-color: #f4f6fc; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); border-top: 5px solid #6c63ff;">
          <div style="padding: 30px; text-align: center; background: linear-gradient(135deg, #6c63ff 0%, #00d4ff 100%); color: #ffffff;">
            <h1 style="margin: 0; font-size: 24px; font-weight: bold;">AuraClinic</h1>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">Premium Healthcare Services</p>
          </div>
          <div style="padding: 30px;">
            <h2 style="color: #111; margin-top: 0;">${payload.title}</h2>
            <p>${payload.body}</p>
            <div style="background-color: #f7f8fa; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #00d4ff;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 5px 0; color: #777; font-weight: bold; width: 100px;">Doctor:</td>
                  <td style="padding: 5px 0; color: #111;">Dr. ${doctorName}</td>
                </tr>
                <tr>
                  <td style="padding: 5px 0; color: #777; font-weight: bold;">Date:</td>
                  <td style="padding: 5px 0; color: #111;">${date}</td>
                </tr>
                <tr>
                  <td style="padding: 5px 0; color: #777; font-weight: bold;">Time Slot:</td>
                  <td style="padding: 5px 0; color: #111;">${timeSlot}</td>
                </tr>
              </table>
            </div>
            <p>If you need to change your appointment, please log in to your patient dashboard at least 2 hours before the scheduled time.</p>
            <p style="margin-top: 30px; font-size: 14px; color: #777;">Thank you for choosing AuraClinic.<br/>Sincerely,<br/>AuraClinic Team</p>
          </div>
          <div style="padding: 15px 30px; background-color: #f7f8fa; text-align: center; font-size: 12px; color: #aaa;">
            This is an automated notification. Please do not reply directly to this email.
          </div>
        </div>
      </div>
    `.trim()
  };
};

const generateWhatsAppTemplate = (patientName, doctorName, date, timeSlot, action = 'booking') => {
  const baseHeader = `*🏥 AURACLINIC CONFIRMATION*`;
  let body = "";

  if (action === 'booking') {
    body = `Hello *${patientName}*, your appointment is confirmed!\n\n👨‍⚕️ *Doctor:* Dr. ${doctorName}\n📅 *Date:* ${date}\n⏰ *Time:* ${timeSlot}\n\nThank you for trusting AuraClinic!`;
  } else if (action === 'reschedule') {
    body = `Hello *${patientName}*, your appointment has been rescheduled.\n\n👨‍⚕️ *Doctor:* Dr. ${doctorName}\n📅 *New Date:* ${date}\n⏰ *New Time:* ${timeSlot}\n\nWe look forward to seeing you.`;
  } else if (action === 'cancellation') {
    body = `Hello *${patientName}*, your appointment with Dr. ${doctorName} on ${date} at ${timeSlot} has been *CANCELLED*.\n\nIf this was a mistake, please visit our platform to book a new slot.`;
  }

  const footer = `\n\n_Manage your bookings via the Patient Dashboard: http://localhost:3000/dashboard_`;

  return {
    recipient: patientName,
    channel: "whatsapp",
    text: `${baseHeader}\n${body}${footer}`
  };
};

const sendNotification = (patientName, doctorName, date, timeSlot, action) => {
  const email = generateEmailTemplate(patientName, doctorName, date, timeSlot, action);
  const whatsapp = generateWhatsAppTemplate(patientName, doctorName, date, timeSlot, action);
  
  console.log(`\n================ SIMULATED NOTIFICATION SENT ================`);
  console.log(`[EMAIL] To: ${patientName} | Subject: ${email.subject}`);
  console.log(`[WHATSAPP] To: ${patientName} | Msg: ${whatsapp.text.replace(/\n/g, ' ')}`);
  console.log(`=============================================================\n`);

  return { email, whatsapp };
};

module.exports = {
  generateEmailTemplate,
  generateWhatsAppTemplate,
  sendNotification
};
