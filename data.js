// Application State
let currentUser = null;
let selectedRole = null;
let currentCommunity = null;
let managingCommunityId = null;
let userCommunities = []; // Communities user has subscribed to (starts empty for new users)
let userSkills = ['React', 'TypeScript', 'Node.js', 'Python', 'Figma', 'PostgreSQL'];
let isNewUser = true; // Track if user is new (just registered)
let allUsers = []; // Array to store all registered users

// In-memory database functions (using JavaScript variables instead of localStorage)
function getUsers() {
    return allUsers;
}

function saveUsers(users) {
    allUsers = [...users];
}

function getCurrentUser() {
    return currentUser;
}

function saveCurrentUser(user) {
    currentUser = { ...user };
}

function clearCurrentUser() {
    currentUser = null;
}

// Sample data from the provided JSON
const communities = [
    {
        id: 1,
        name: "Разработчики будущего",
        company: "TechHub",
        category: "Технологии и IT",
        description: "Сообщество профессиональных разработчиков, дизайнеров и продуктовых менеджеров. Делимся опытом, обсуждаем новые технологии и работаем над интересными проектами вместе.",
        members: 12543,
        avatar: "👨‍💻",
        joined: false,
        posts: [
            {
                id: 1,
                communityName: "Разработчики будущего",
                communityAvatar: "👨‍💻",
                time: "2 часа назад",
                content: "Сегодня мы запустили новую функцию в нашем приложении! Команда отлично поработала над этим проектом. Спасибо всем участникам сообщества за поддержку и обратную связь! 🚀",
                image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400",
                likes: 142,
                comments: 28,
                liked: false
            },
            {
                id: 2,
                communityName: "Разработчики будущего",
                communityAvatar: "👨‍💻",
                time: "5 часов назад",
                content: "Поделюсь полезным материалом про best practices в веб-разработке. Очень помогло мне в последнем проекте. Рекомендую всем начинающим разработчикам!",
                likes: 89,
                comments: 15,
                liked: false
            }
        ],
        cases: [
            {
                name: "Разработка мобильного приложения",
                description: "Нужен опытный разработчик для создания приложения на React Native с интеграцией backend API",
                difficulty: "Среднее",
                skills: ["React Native", "TypeScript", "API"],
                deadline: "до 25 ноября"
            }
        ]
    },
    {
        id: 2,
        name: "Дизайнеры и творцы",
        company: "Creative Studio",
        category: "Дизайн и творчество",
        description: "Объединение талантливых дизайнеров, иллюстраторов и художников. Обсуждаем тренды в дизайне и делимся опытом.",
        members: 8942,
        avatar: "🎨",
        joined: false,
        posts: [
            {
                id: 3,
                communityName: "Дизайнеры и творцы",
                communityAvatar: "🎨",
                time: "3 часа назад",
                content: "Новый тренд в UI/UX 2025 - минималистичные интерфейсы с яркими акцентами. Что думаете об этом подходе?",
                image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600&h=400",
                likes: 156,
                comments: 34,
                liked: false
            }
        ],
        cases: [
            {
                name: "Дизайн веб-сайта",
                description: "Создание современного дизайна для корпоративного сайта в Figma с полным UI kit",
                difficulty: "Легко",
                skills: ["Figma", "UI/UX", "Web Design"],
                deadline: "до 30 октября"
            }
        ]
    },
    {
        id: 3,
        name: "Биоинженеры будущего",
        company: "BioTech Lab",
        category: "Генная инженерия",
        description: "Сообщество специалистов в области генной инженерии и биотехнологий",
        members: 3421,
        avatar: "🧬",
        joined: false,
        posts: [],
        cases: [
            {
                name: "Анализ генетических данных",
                description: "Требуется специалист для работы с большими данными в области генетики",
                difficulty: "Сложно",
                skills: ["Python", "Биоинформатика", "Machine Learning"],
                deadline: "до 15 декабря"
            }
        ]
    },
    {
        id: 4,
        name: "Радиотехника и связь",
        company: "SignalTech",
        category: "Радиотехника",
        description: "Профессионалы в области радиотехники, беспроводных систем и телекоммуникаций",
        members: 5678,
        avatar: "📡",
        joined: false,
        posts: [],
        cases: []
    },
    {
        id: 5,
        name: "Маркетинг и продажи",
        company: "MarketPro",
        category: "Маркетинг",
        description: "Сообщество специалистов по маркетингу, PR и продвижению продуктов",
        members: 15627,
        avatar: "📊",
        joined: false,
        posts: [],
        cases: []
    },
    {
        id: 6,
        name: "Бизнес и стартапы",
        company: "StartupHub",
        category: "Бизнес",
        description: "Площадка для предпринимателей и основателей стартапов",
        members: 9834,
        avatar: "💼",
        joined: false,
        posts: [],
        cases: []
    },
    {
        id: 7,
        name: "Академия знаний",
        company: "EduTech",
        category: "Образование",
        description: "Образовательное сообщество для преподавателей и методистов",
        members: 7234,
        avatar: "📚",
        joined: false,
        posts: [],
        cases: []
    }
];

const allSkills = [
    "React", "TypeScript", "JavaScript", "Python", "Java", "Node.js", 
    "React Native", "Figma", "UI/UX", "Web Design", "GitHub Actions", 
    "Docker", "PostgreSQL", "MongoDB", "DevOps", "API"
];

// Welcome post for new users or users with no subscriptions
const welcomePost = {
    id: 'welcome',
    communityName: 'Work it Team',
    communityAvatar: '👋',
    time: 'Только что',
    content: 'Добро пожаловать в Work it! 🎉\n\nМы рады видеть вас в нашем сообществе. Здесь вы найдете:\n• Интересные проекты и кейсы от ведущих компаний\n• Возможность развивать свои навыки на практике\n• Сообщество профессионалов в вашей области\n\nНачните с вкладки "Поиск" — найдите сообщества, которые вам интересны, и подпишитесь на них!',
    image: null,
    likes: 0,
    comments: 0,
    liked: false
};

const userProfile = {
    firstName: "Мария",
    lastName: "Иванова",
    middleName: "Александровна",
    country: "Россия",
    city: "Москва",
    name: "Мария Иванова",
    username: "maria_ivanova",
    email: "maria@example.com",
    password: "password",
    description: "Full-stack разработчик • Любитель кофе и открытых технологий",
    location: "Москва, Россия",
    university: "МГУ им. М.В. Ломоносова",
    company: "",
    userType: "specialist",
    joinDate: "С Октября 2023",
    status: "Специалист",
    subscribedCommunities: [],
    stats: {
        communities: 0,
        cases: 0,
        reputation: 0
    },
    skills: [
        "React",
        "TypeScript",
        "Node.js",
        "Python",
        "Figma",
        "PostgreSQL"
    ],
    achievements: [
        {
            icon: "🎖️",
            name: "Ранний участник",
            description: "В сообществе более 1 года",
            color: "blue"
        },
        {
            icon: "📈",
            name: "Активный участник",
            description: "100+ активностей",
            color: "green"
        },
        {
            icon: "📚",
            name: "Наставник",
            description: "Помог 15+ новичкам",
            color: "blue"
        }
    ]
};