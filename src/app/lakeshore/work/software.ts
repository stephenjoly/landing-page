import { codingProjects } from '../../projects/data'

// Match the names in the public catalogue. Keep the new copy and ordering
// local to Lakeshore so that archived project links and descriptions stay put.
type Software = {
  name: string
  slug: string
  topic: string
  medium: string
  summary: string
  note?: { title: string; body: string; example: string }
}

const tools: Software[] = [
  {
    name: 'Jolify for PowerPoint',
    slug: 'jolify-for-powerpoint',
    topic: 'Productivity',
    medium: 'PowerPoint add-in',
    summary:
      'I built a PowerPoint add-in to line up shapes, swap objects and reuse layouts across slides.',
  },
  {
    name: 'Social Knowledge',
    slug: 'social-knowledge',
    topic: 'Personal knowledge',
    medium: 'Video archive',
    summary:
      'I built a private video archive that lets me find a clip from a few words I remember hearing.',
  },
  {
    name: 'Traefik Rules Manager',
    slug: 'traefik-rules-manager',
    topic: 'Infrastructure',
    medium: 'Home lab',
    summary:
      'I can look up any address in my home lab and change which service it points to from my browser.',
  },
  {
    name: 'Market Call Summaries',
    slug: 'market-call-summaries',
    topic: 'Data analysis',
    medium: 'Broadcast archive',
    summary:
      'I built Market Call Tracker to look up a guest’s picks on BNN and see what happened after the broadcast.',
  },
  {
    name: 'Backup Agent',
    slug: 'backup-agent',
    topic: 'Infrastructure',
    medium: 'Linux and macOS',
    summary:
      'I wanted to open a dated folder and see my files exactly as they were on backup day.',
    note: {
      title: 'A familiar way to restore a file',
      body: 'I built a backup tool that uses rsync to copy files to network storage. Each run creates a dated snapshot. To restore a document, I can open the folder for that day and copy it back.',
      example:
        'When a file stays the same, the next snapshot uses a hard link to the existing copy. Each folder looks complete, and unchanged files take up space only once. I can schedule checks and choose how long to keep older snapshots.',
    },
  },
  {
    name: 'Deploy Wizard',
    slug: 'deploy-wizard',
    topic: 'Infrastructure',
    medium: 'Command line',
    summary:
      'I turned the steps for previewing a Docker Compose app on my home lab into a guided command.',
    note: {
      title: 'A preview for a branch',
      body: 'When I’m trying a change, I want a place to open it in a browser before I merge it. I built a command-line wizard that inspects the project and helps me prepare its staging configuration.',
      example:
        'The wizard builds and checks the image, deploys it to a staging host and sets up a route through Traefik. A branch can have its own preview address, so I can compare two versions side by side.',
    },
  },
  {
    name: 'Pizza Dough + Calorie Calculator',
    slug: 'pizza-calculator',
    topic: 'Everyday tools',
    medium: 'Recipe calculator',
    summary:
      'I built one place to plan a batch of dough and work out how much goes into each pizza.',
    note: {
      title: 'Start with the number of pizzas',
      body: 'I wanted to plan dinner in pizzas, then work backwards to flour, water and the other ingredients. The calculator lets me choose a dough style and adjust the batch for the size and number of pizzas I’m making.',
      example:
        'Four dough balls at 250 grams each call for a kilogram of dough. Once the batch is set, I can add toppings and change the serving size to see how the estimate changes per slice.',
    },
  },
  {
    name: 'Codex Session Indexer',
    slug: 'codex-session-indexer',
    topic: 'Personal knowledge',
    medium: 'Command line',
    summary:
      'I made a local index of coding sessions so I can pick up a project where I left it.',
    note: {
      title: 'Keep the history with the project',
      body: 'A single recent sessions list gets hard to scan when I’m moving between projects. I wrote a utility that reads the session history on my machine and groups it by working directory.',
      example:
        'Each project gets a Markdown file with its own recent sessions. A separate index covers all projects. The original sessions stay where they are, and the next run can pick up just the changes.',
    },
  },
  {
    name: 'Screenshot Sense',
    slug: 'screenshot-sense',
    topic: 'Personal knowledge',
    medium: 'macOS app',
    summary:
      'I’m building a Mac app that groups related screenshots so I can review a whole task at once.',
    note: {
      title: 'Which screenshots belong together?',
      body: 'I often take several screenshots while I’m working through one problem. The app reads text on my Mac and uses the timing of each capture and the words it shares with nearby images to suggest groups.',
      example:
        'I can split a group, merge it with the previous one or edit its summary. Those corrections carry over to the next review. I can mark captures for later deletion and keep the decision in my hands.',
    },
  },
]

export const software = tools.map((tool) => {
  const original = codingProjects.find((p) => p.name === tool.name)
  if (!original) throw new Error('Missing project record for ' + tool.name)
  return {
    ...tool,
    logo: original.logo,
    // The archived Deploy Wizard site returns 404 and has no public replacement.
    link: tool.slug === 'deploy-wizard' ? undefined : original.link,
    inProgress: original.status === 'wip',
  }
})
