# **App Name**: HealthAI Assistant

## Core Features:

- Chat Interface: Chat interface accepting text or voice input.
- Prescription Upload: Image upload for prescriptions. Use Google Vision API to extract data.
- Scan Upload: MRI/CT scan upload section with a 3D viewer (using `cornerstone.js` or similar).
- Scan Interpretation: Tool for AI interpreting MRI/CT scans via Google’s MedLM Imaging API.
- Web Search Results: Display of real-time web search results.
- Theme Switcher: Enable user to switch between dark and light themes.
- Multilingual Support: Support translation between English, Hindi, Telugu, Urdu, etc. LLMs answer in preferred output language, set via user settings
- Mobile Compatibility: Fully responsive layout, optimized for smartphones and tablets.
- Live Interaction UI: Gemini-style real-time speech interaction
- Health Report Card: Generate a summary after scan/prescription
- User Profiles: Store user uploads, history, preferences
- Doctor Feedback Mode: Allows clinician review/feedback
- Voice Emotion Detection: Detect urgency in user's tone (optional AI layer)
- Smart Medication Reminders: Set reminders based on medicine, dosage, and frequency
- Emergency Help Mode: One-tap button for nearest hospitals, ambulance, emergency contacts
- Health Insights Dashboard: Visualize medication adherence, scans, doctor feedback

## Style Guidelines:

- Primary color: Dark, muted blue (#4A6572) for a professional and calming feel, referencing the reliable and trustworthy nature of healthcare.
- Background color: Very dark gray (#232A34) for a sleek dark theme.
- Accent color: Soft lavender (#B2B1D9) as an analogous contrast, drawing from the softer side of healthcare and healing. Will be used for interactive elements and highlights.
- Body font: 'PT Sans', sans-serif for legibility and a modern feel
- Headline font: 'Space Grotesk', sans-serif, for a tech-oriented, cutting-edge aesthetic.
- Use parallax effects on 'About,' 'Chat,' 'Upload,' 'Scan,' and 'Team' sections to create depth and engagement.
- Loading animations to entertain the user while AI is generating a response. These must be subtle.