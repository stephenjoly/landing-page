export type Entry = {
  title: string
  id?: string
  dates?: string
  role?: string
  text: string
  bullets?: string[]
  positions?: { title: string; dates: string; text: string }[]
  link?: { label: string; href: string }
}

export const chapters: { id: string; title: string; items: Entry[] }[] = [
  {
    id: 'experience',
    title: 'Experience',
    items: [
      {
        title: 'Dayforce',
        dates: 'Nov 2025 – Present',
        role: 'Manager, Customer Deployment',
        text: 'I lead onboarding, implementation, training and support for Dayforce Strategic Workforce Planning. My team takes over from sales and brings what we learn from customers back to the product team.',
        bullets: [
          'After Dayforce acquired Agentnoon, I wrote the deployment playbook and co-developed training for implementation teams. We designed the process around a goal of growing from 23 customers to 1,200.',
          'I handled the entire implementation for our largest workforce planning customer, a Fortune 500 company, and served as its primary contact. I developed a new way to deploy the product using Dayforce’s own systems.',
          'I coordinated delivery of eight major sets of product features and automated handoffs across Jira and Confluence.',
          'I modelled workforce spending and presented a forecast of US$41 million in potential reductions to senior leaders. The forecast included contingencies.',
        ],
      },
      {
        title: 'Agentnoon',
        dates: 'Sep – Oct 2025',
        role: 'AI Customer Deployment Product Manager',
        text: 'I led customer deployment at Agentnoon, a workforce planning startup in Y Combinator’s Winter 2022 cohort. I worked with enterprise customers around the world to understand how they planned staffing and organizational changes.',
        bullets: [
          'I helped turn custom reports into a service other customers could use and worked with engineering to prioritize changes that came up during deployments. I joined Dayforce through the acquisition.',
        ],
      },
      {
        title: 'Deloitte Canada',
        dates: '2018 – 2025',
        role: 'Regulatory Risk Intern to Senior Consultant',
        text: 'I returned full-time in 2020 after my internship. Across 29 projects, I went from helping banks prepare for disruptions to advising organizations on workforce strategy and AI.',
        positions: [
          {
            title: 'Senior Consultant, Strategy and Innovation',
            dates: '2025',
            text: 'In the Office of Generative AI, I led discovery for a tool to share client knowledge across teams. I also built a Power BI model to estimate AI’s effect on workforce capacity and wrote an Excel function that queried an Azure-hosted language model.',
          },
          {
            title: 'Senior Consultant, Workforce Transformation',
            dates: '2023 – 2025',
            text: 'I ran more than ten workshops and guided five university teams through a new annual workforce planning process. For a public safety organization preparing for union negotiations, I built a job matching tool that reached 90% accuracy and saved over $17,000.',
          },
          {
            title: 'Consultant, Workforce Transformation',
            dates: '2022 – 2023',
            text: 'I managed more than 100 leadership assessments for an airport authority and synthesized feedback into 58 individual profiles. For an energy company, I analysed more than 10,000 employer reviews across ten competitors.',
          },
          {
            title: 'Business Analyst, Crisis and Resilience',
            dates: '2020 – 2022',
            text: 'I helped an international bank plan its response to new UK resilience requirements and produced reports for executives and the board. On another engagement, I guided 61 business units through an impact assessment. My Python and VBA tools saved 165 hours.',
          },
          {
            title: 'Intern, Regulatory Risk and Compliance',
            dates: '2018 – 2019',
            text: 'I produced 23 Tableau figures for a bank’s Chief Risk Officer and organized more than 150 regulatory summaries into eight manuals. I also visited seven First Nations communities in Northern Ontario to audit three provincial services.',
          },
        ],
        link: {
          label: 'Explore my consulting work',
          href: '/lakeshore/work#index',
        },
      },
      {
        title: 'HomEquity Bank',
        dates: '2017',
        text: 'As a process analyst in the Business Process Improvement Office, I built an Excel quality assurance tool that saved about 180 hours per quarter. I also cut the time needed for each daily operations report by 57%.',
      },
    ],
  },
  {
    id: 'education',
    title: 'Education',
    items: [
      {
        title: 'University of Toronto · 2015–2020',
        text: 'Bachelor of Applied Science in Chemical Engineering, with a minor and certificate in Advanced Manufacturing Technology and Engineering Business. My capstone focused on designing a plant to produce 50,000 tonnes of latex a year.',
      },
      {
        title: 'A.R.S. Armenian Private School',
        text: 'High School Diploma',
      },
    ],
  },
  {
    id: 'research',
    title: 'Research',
    items: [
      {
        title: 'Motivation in engineering teams · 2020',
        text: 'As a research assistant at the Troost Institute for Leadership Education in Engineering, I worked with Dr. Emily Moore to investigate what motivates engineering students working in teams.',
        bullets: [
          'I reviewed more than 40 papers across psychology, organizational behaviour and engineering education.',
          'I presented my findings to professors and peers, including ways to address team conflict and introduce mindfulness into engineering courses.',
        ],
      },
    ],
  },
  {
    id: 'leadership',
    title: 'Leadership & community',
    items: [
      {
        title: 'University of Toronto · 2019–2020',
        text: 'As Lead Campus Experience Officer in the Vice Dean’s Office, I organized a team of 12 student leaders across marketing, events, finance and logistics. I reported on the pilot to the Dean’s Strategic Fund committee.',
      },
      {
        title: 'You’re Next Career Network',
        dates: '2019 – 2020',
        text: 'Operations Associate, University of Toronto',
      },
      {
        title: 'Chemical Engineering Mentorship Program',
        dates: '2017 – 2020',
        text: 'Mentor, University of Toronto',
      },
      {
        title: 'Phi Gamma Delta',
        dates: '2016 – 2020',
        text: 'I held four leadership roles at the University of Toronto chapter.',
        positions: [
          {
            title: 'Chair, Change Management Office',
            dates: '2019 – 2020',
            text: 'I ran three workshops to identify 46 operational gaps and develop 55 possible solutions.',
          },
          {
            title: 'Chapter President',
            dates: '2018 – 2019',
            text: 'Our 30 members organized more than 50 events, raised over $10,000 and contributed more than 700 hours of community service.',
          },
          {
            title: 'Treasurer and Vice-President',
            dates: '2017 – 2018',
            text: 'I helped the chapter clear more than $10,000 in debt and prepared financial statements for the board.',
          },
          {
            title: 'Chair, Recruitment Committee',
            dates: '2016 – 2018',
            text: 'I coordinated a team of 23 students to plan events across ten student organizations.',
          },
        ],
      },
      {
        title: 'Sara Corning Centre for Genocide Education',
        dates: '2014 – 2015',
        text: 'I filmed and edited 100 interviews for “100 Voices,” a project commemorating the lives lost in the Armenian Genocide of 1915.',
        link: {
          label: 'Watch the 100 Voices teaser',
          href: 'https://www.youtube.com/watch?v=qYw7WXkD5A4',
        },
      },
      {
        title: 'Armenian National Committee of Toronto',
        dates: '2014 – 2015',
        text: 'As a board member, I represented young people and served as a liaison to the Armenian Youth Federation.',
      },
      {
        title: 'Armenian Youth Federation of Canada',
        dates: '2013 – 2015',
        text: 'I organized public lectures, youth workshops and chapter retreats as Vice President of the Political Committee and Secretary of the Educational and Public Relations Committee.',
      },
    ],
  },
  {
    id: 'writing',
    title: 'Writing & speaking',
    items: [
      {
        title: 'Dayforce Discover · Las Vegas',
        dates: 'Speaker',
        text: 'I led a one-hour breakout session on strategic workforce planning for HR teams. The session drew 145 registrations. I also met with customers to see how their existing planning processes could work in Dayforce.',
        id: 'dayforce-discover',
      },
      {
        title: 'Caribbean Canada Leader Dialogue',
        dates: 'July 2025',
        text: 'I wrote about what I learned from working across cultures during the 2025 dialogue.',
        link: {
          label: 'Read the article',
          href: '/articles/what-i-learned-from-the-2025-caribbean-canada-leader-dialogue',
        },
      },
      {
        title: 'Career Compass · Skule Alumni Outreach',
        dates: '2021',
        text: 'I joined a University of Toronto Engineering alumni conversation about mentorship and preparing for the transition from school to work.',
        link: {
          label: 'Watch the conversation',
          href: 'https://www.youtube.com/watch?v=FqeHt8hc7cY',
        },
      },
      {
        title: 'Undergraduate Engineering Research Day',
        dates: '2020',
        text: 'I presented my research into how students’ confidence in their abilities can affect motivation and teamwork in engineering courses.',
        link: {
          label: 'Watch the research presentation',
          href: 'https://www.youtube.com/watch?v=5vmLojt20ec',
        },
      },
    ],
  },
  {
    id: 'skills',
    title: 'Skills',
    items: [
      {
        title: 'Customer experience',
        text: 'Enterprise onboarding, deployment planning, training, support, product adoption and customer feedback.',
      },
      {
        title: 'Consulting',
        text: 'Strategic workforce planning, organizational design, workshop facilitation, operational resilience and regulatory risk.',
      },
      {
        title: 'Analysis and automation',
        text: 'Excel, Power Query, Power Pivot, M, DAX, VBA, Power BI, Tableau and Python.',
      },
      {
        title: 'Project delivery and software',
        text: 'PowerPoint, Project, Visio, Jira and Confluence. I also work with Cursor and Codex and have experience with React, TypeScript, Next.js, REST APIs and Linux.',
      },
    ],
  },
  {
    id: 'languages',
    title: 'Languages',
    items: [
      {
        title: 'English',
        text: 'Native or bilingual proficiency',
      },
      {
        title: 'Armenian',
        text: 'Limited working proficiency',
      },
      {
        title: 'French',
        text: 'Elementary proficiency',
      },
    ],
  },
  {
    id: 'awards',
    title: 'Awards & recognition',
    items: [
      {
        title: 'Troost ILead Leaders of Tomorrow Award',
        dates: '2020',
        text: 'University of Toronto',
      },
      {
        title: 'RE/MAX Entry Scholarship',
        dates: '2015',
        text: 'University entrance award',
      },
      {
        title: 'Hallmark Scholarship Program for Students',
        text: 'First Year University Scholarship for Engineering and Architecture',
      },
      {
        title: 'Community recognition',
        text: 'School Community Volunteer Award, Active Political Involvement Award and Silver Dot Award.',
      },
    ],
  },
]
