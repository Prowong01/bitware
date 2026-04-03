/**
 * Generate .ics file content for Google Calendar invitation
 */
export function generateIcsFile(
    title: string,
    description: string,
    startTime: Date,
    endTime: Date,
    location?: string,
    organizerEmail: string = 'no-reply@capynesspsychology.com'
): string {
    // Format dates in UTC format for .ics (YYYYMMDDTHHMMSSZ)
    const formatDate = (date: Date): string => {
        const year = date.getUTCFullYear();
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const day = String(date.getUTCDate()).padStart(2, '0');
        const hours = String(date.getUTCHours()).padStart(2, '0');
        const minutes = String(date.getUTCMinutes()).padStart(2, '0');
        const seconds = String(date.getUTCSeconds()).padStart(2, '0');
        return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
    };

    // Generate unique ID for the event
    const uid = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}@capynesspsychology.com`;

    // Escape special characters in text fields
    const escapeText = (text: string): string => {
        return text
            .replace(/\\/g, '\\\\')
            .replace(/;/g, '\\;')
            .replace(/,/g, '\\,')
            .replace(/\n/g, '\\n');
    };

    const dtstart = formatDate(startTime);
    const dtend = formatDate(endTime);
    const dtstamp = formatDate(new Date());
    const summary = escapeText(title);
    const desc = escapeText(description);
    const loc = location ? escapeText(location) : '';

    const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Capyness Psychology//Booking System//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:REQUEST',
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART:${dtstart}`,
        `DTEND:${dtend}`,
        `SUMMARY:${summary}`,
        `DESCRIPTION:${desc}`,
        loc ? `LOCATION:${loc}` : '',
        `ORGANIZER;CN=Capyness Psychology:MAILTO:${organizerEmail}`,
        'STATUS:CONFIRMED',
        'SEQUENCE:0',
        'BEGIN:VALARM',
        'TRIGGER:-PT15M',
        'ACTION:DISPLAY',
        'DESCRIPTION:Reminder: Therapy Session in 15 minutes',
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR'
    ]
        .filter(line => line !== '') // Remove empty lines
        .join('\r\n');

    return icsContent;
}

