// Seed data. Place coordinates are approximate (Muscat area); edit them to your real study spots.
const day = 86400000
const at = (offsetDays) => new Date(new Date(Date.now() + offsetDays * day).toISOString().slice(0, 10) + "T00:00:00Z")

export const demoUser = { email: "sara@gmail.com", username: "Sara", password: "Sara@123" }

export const categories = () => [
    { name: "Coursework", description: "Assignments and projects", color: "primary", taskLimit: 10, isArchived: false },
    { name: "Exams", description: "Quizzes, tests and revision", color: "danger", taskLimit: 8, isArchived: false },
    { name: "Personal", description: "Everyday errands", color: "success", taskLimit: 15, isArchived: false },
    { name: "Clubs", description: "Student societies and events", color: "info", taskLimit: 5, isArchived: false },
    { name: "Old semester", description: "Archived from last term", color: "secondary", taskLimit: 5, isArchived: true }
]

export const tasks = (email) => [
    { email, title: "Project report", description: "Prepare the first project report.", dueDate: at(5), priority: "high", status: "pending", category: "Coursework", estimatedHours: 6, reminder: true },
    { email, title: "Draw diagrams", description: "Create diagrams for the assignment.", dueDate: at(9), priority: "medium", status: "pending", category: "Coursework", estimatedHours: 3, reminder: false },
    { email, title: "Complete homework", description: "Review and submit the homework.", dueDate: at(-5), priority: "low", status: "completed", category: "Coursework", estimatedHours: 2, reminder: false, completedAt: at(-6) },
    { email, title: "Study for the quiz", description: "Read chapters 4 and 5.", dueDate: at(-3), priority: "high", status: "pending", category: "Exams", estimatedHours: 4, reminder: true },
    { email, title: "Book lab slot", description: "Reserve a slot in the networks lab.", dueDate: at(2), priority: "medium", status: "pending", category: "Coursework", estimatedHours: 0.5, reminder: true },
    { email, title: "Buy stationery", description: "Notebooks and pens.", dueDate: at(12), priority: "low", status: "pending", category: "Personal", estimatedHours: 1, reminder: false },
    { email, title: "Club meeting notes", description: "Write up notes from the coding club.", dueDate: at(-8), priority: "low", status: "completed", category: "Clubs", estimatedHours: 1, reminder: false, completedAt: at(-8) },
    { email, title: "Revise Redux slides", description: "Go over slices and thunks.", dueDate: at(1), priority: "high", status: "pending", category: "Exams", estimatedHours: 3, reminder: true }
]

export const places = () => [
    { name: "SQU Main Library", address: "Sultan Qaboos University, Al Khoudh", type: "library", lat: 23.5886, lng: 58.1693, rating: 4.6, hasWifi: true },
    { name: "Study Cafe Qurum", address: "Qurum, Muscat", type: "cafe", lat: 23.605, lng: 58.425, rating: 4.2, hasWifi: true },
    { name: "Al Khuwair Quiet Room", address: "Al Khuwair, Muscat", type: "study-room", lat: 23.595, lng: 58.4, rating: 3.9, hasWifi: false },
    { name: "Seeb Public Library", address: "Seeb, Muscat Governorate", type: "library", lat: 23.67, lng: 58.189, rating: 4.1, hasWifi: true },
    { name: "Computing Lab B12", address: "College of Computing, Muscat Branch", type: "lab", lat: 23.59, lng: 58.41, rating: 4.4, hasWifi: true },
    { name: "Ruwi Reading Cafe", address: "Ruwi, Muscat", type: "cafe", lat: 23.588, lng: 58.54, rating: 3.8, hasWifi: true }
]
