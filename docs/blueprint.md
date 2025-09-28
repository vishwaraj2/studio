# **App Name**: DroneMed Assistance

## Core Features:

- Delivery Request Input: Collect user input for payload description and automatically fetch the user's current location.
- Delivery Request Submission: Submit the delivery request including payload description, location coordinates, and a timestamp to the Firebase database. Use a tool to check delivery requests to automatically set the urgency flag. 
- Live Reporting Camera: Integrate camera functionality for users to record and upload live video reports.
- Video Upload: Allow users to record up to 10 seconds of video and upload it to Firebase storage.
- Report Metadata: Store video report metadata (video URL, location coordinates, and timestamp) in the Firebase database.
- Location Tracking: Enable real-time location tracking during live reporting to accurately log incident locations. Continuously fetch the drone’s coordinates for reporting back to home base.
- User Interface: Develop a simple, easy-to-use UI to avoid further assistance by any other users.

## Style Guidelines:

- Primary color: Deep sky blue (#00BFFF), conveying trust and clarity, vital for emergency response.
- Background color: Light cyan (#E0FFFF), creating a calming and professional backdrop.
- Accent color: Electric blue (#7DF9FF), highlighting critical actions and information with an energetic contrast.
- Font: 'Inter', a sans-serif typeface known for its readability, should be used for both headlines and body text, and for the same reason it would make sense as labels for fields where computer code may appear.
- Use clear, universally recognizable icons to represent different types of requests and report functions.
- Maintain a clean and intuitive layout that ensures ease of navigation for users in urgent situations.
- Incorporate subtle animations to provide feedback and guide users through different actions without distracting from the app's core functionality.