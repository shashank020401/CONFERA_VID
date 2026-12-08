import logo from './logo.png'
import prof1 from './prof1.jpg'
import prof2 from './prof2.jfif'
import prof3 from './prof3.jfif'
import prof4 from './prof4.jfif'
import logo1 from './logo1.png'
import logo2 from './logo2.png'
import logo3 from './logo3.png'
import logo4 from './logo4.png'
import logo5 from './logo5.png'
import logo6 from './logo6.png'
import pic1 from './pic1.png'
import pic2 from './pic2.png'
import pic3 from './pic3.png'
import pic4 from './pic4.jfif'

export const assets = {
    logo,
    logo1,
    logo2,
    logo3,
    logo4,
    logo5,
    logo6,
    prof1,
    prof2,
    prof3,
    prof4,
    pic1,
    pic2,
    pic3,
    pic4,
}

export const dummyUser = {
    id: "user_mock_001",
    fullName: "Joseph Vijay",
    firstName: "Joseph",
    lastName: "Vijay",
    name: "Joseph Vijay",
    primaryEmailAddress: {
        emailAddress: "josephvijay@gmail.com",
    },
    imageUrl:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
};

export const dummyStats = {
    plan: "premium",
    monthlyCount: 8,
    monthlyLimit: null,
    maxParticipants: 100,
};

export const dummySessions = [
    {
        id: 1,
        meetingId: "qwe-rty-uio",
        title: "Sprint Planning & Roadmap Review",
        status: "ended",
        createdAt: "2026-08-14T09:30:00.000Z",
        endedAt: "2026-08-14T10:45:00.000Z",
        host: {
            id: "user_mock_001",
            name: "Joseph Vijay",
            email: "alex.rivera@example.com",
        },
        participants: [
            {
                user: {
                    id: "user_mock_001",
                    email: "alex.rivera@example.com",
                },
                name: "Joseph Vijay",
                joinedAt: "2026-08-14T09:30:00.000Z",
                leftAt: "2026-08-14T10:45:00.000Z",
            },
            {
                user: {
                    id: "user_mock_002",
                    email: "sarah.chen@example.com",
                },
                name: "Rahul Saanvi",
                joinedAt: "2026-08-14T09:31:12.000Z",
                leftAt: "2026-08-14T10:44:20.000Z",
            },
            {
                user: {
                    id: "user_mock_003",
                    email: "marcus.vance@example.com",
                },
                name: "Monkey D.Luffy",
                joinedAt: "2026-08-14T09:32:05.000Z",
                leftAt: "2026-08-14T10:45:00.000Z",
            },
            {
                user: {
                    id: "user_mock_004",
                    email: "elena.rostova@example.com",
                },
                name: "Roronoa Zoro",
                joinedAt: "2026-08-14T09:35:40.000Z",
                leftAt: "2026-08-14T10:40:15.000Z",
            },
        ],
        messages: [
            {
                id: "m1",
                senderId: "user_mock_001",
                senderName: "Joseph Vijay",
                text: "Welcome everyone! Let's kick off with the Q3 milestone updates.",
                timestamp: "2026-08-14T09:31:00.000Z",
            },
            {
                id: "m2",
                senderId: "user_mock_002",
                senderName: "Rahul Saanvi",
                text: "The frontend redesign is 90% completed and currently in QA review.",
                timestamp: "2026-08-14T09:34:10.000Z",
            },
            {
                id: "m3",
                senderId: "user_mock_003",
                senderName: "Monkey D.Luffy",
                text: "Backend API endpoints are ready on staging server.",
                timestamp: "2026-08-14T09:36:22.000Z",
            },
            {
                id: "m4",
                senderId: "user_mock_001",
                senderName: "Joseph Vijay",
                text: "Awesome work team. Let's aim for shipping next Wednesday!",
                timestamp: "2026-08-14T09:42:00.000Z",
            },
        ],
    },

    {
        id: 2,
        meetingId: "zxc-vbn-mas",
        title: "Product Design Critique & Demo",
        status: "active",
        createdAt: "2026-08-14T14:15:00.000Z",
        endedAt: null,
        host: {
            id: "user_mock_002",
            name: "Rahul Saanvi",
            email: "sarah.chen@example.com",
        },
        participants: [
            {
                user: {
                    id: "user_mock_002",
                    email: "sarah.chen@example.com",
                },
                name: "Rahul Saanvi",
                joinedAt: "2026-08-14T14:15:00.000Z",
                leftAt: null,
            },
            {
                user: {
                    id: "user_mock_001",
                    email: "alex.rivera@example.com",
                },
                name: "Joseph Vijay",
                joinedAt: "2026-08-14T14:16:30.000Z",
                leftAt: null,
            },
            {
                user: {
                    id: "user_mock_005",
                    email: "david.kim@example.com",
                },
                name: "David Kim",
                joinedAt: "2026-08-14T14:18:10.000Z",
                leftAt: null,
            },
        ],
        messages: [
            {
                id: "m10",
                senderId: "user_mock_002",
                senderName: "Rahul Saanvi",
                text: "Sharing my screen now to show the updated mobile layout.",
                timestamp: "2026-08-14T14:17:00.000Z",
            },
            {
                id: "m11",
                senderId: "user_mock_001",
                senderName: "Joseph Vijay",
                text: "The new sidebar drawer looks super clean!",
                timestamp: "2026-08-14T14:19:40.000Z",
            },
        ],
    },

    {
        id: 3,
        meetingId: "abc-def-ghi",
        title: "Weekly Engineering Standup",
        status: "ended",
        createdAt: "2026-08-13T10:00:00.000Z",
        endedAt: "2026-08-13T10:30:00.000Z",
        host: {
            id: "user_mock_001",
            name: "Joseph Vijay",
            email: "alex.rivera@example.com",
        },
        participants: [
            {
                user: {
                    id: "user_mock_001",
                    email: "alex.rivera@example.com",
                },
                name: "Joseph Vijay",
                joinedAt: "2026-08-13T10:00:00.000Z",
                leftAt: "2026-08-13T10:30:00.000Z",
            },
            {
                user: {
                    id: "user_mock_004",
                    email: "elena.rostova@example.com",
                },
                name: "Roronoa Zoro",
                joinedAt: "2026-08-13T10:01:00.000Z",
                leftAt: "2026-08-13T10:30:00.000Z",
            },
        ],
        messages: [
            {
                id: "m20",
                senderId: "user_mock_004",
                senderName: "Roronoa Zoro",
                text: "All automated test suites are passing.",
                timestamp: "2026-08-13T10:10:00.000Z",
            },
        ],
    },
];

export const dummyMeetingDetails = {
    id: 101,
    meetingId: "abc-def-ghi",
    title: "Instant Meeting",
    status: "active",
    createdAt: new Date().toISOString(),
    host: {
        id: "user_mock_001",
        name: "Joseph Vijay",
        email: "alex.rivera@example.com",
    },
};

export const dummyRemoteParticipants = [
    {
        socketId: "socket_sarah_002",
        userId: "user_mock_002",
        userName: "Rahul Saanvi",
        stream: null,
        audioEnabled: true,
        videoEnabled: true,
    },
    {
        socketId: "socket_marcus_003",
        userId: "user_mock_003",
        userName: "Monkey D.Luffy",
        stream: null,
        audioEnabled: false,
        videoEnabled: true,
    },
    {
        socketId: "socket_elena_004",
        userId: "user_mock_004",
        userName: "Roronoa Zoro",
        stream: null,
        audioEnabled: true,
        videoEnabled: false,
    },
];

export const dummyInitialChatMessages = [
    {
        id: "chat_01",
        senderId: "user_mock_002",
        senderName: "Rahul Saanvi",
        text: "Hey Joseph! Can you hear me clearly?",
        time: "02:15 PM",
    },
    {
        id: "chat_02",
        senderId: "user_mock_003",
        senderName: "Monkey D.Luffy",
        text: "Loud and clear! Ready for the walkthrough.",
        time: "02:16 PM",
    },
];