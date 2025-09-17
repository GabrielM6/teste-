import { ScrumboardUser } from '../app/pages/apps/scrumboard/interfaces/scrumboard-user.interface';
import { ScrumboardLabel } from '../app/pages/apps/scrumboard/interfaces/scrumboard-label.interface';
import { Scrumboard } from '../app/pages/apps/scrumboard/interfaces/scrumboard.interface';
import { DateTime } from 'luxon';
import { ScrumboardAttachment } from '../app/pages/apps/scrumboard/interfaces/scrumboard-attachment.interface';
import { ScrumboardComment } from '../app/pages/apps/scrumboard/interfaces/scrumboard-comment.interface';

export const scrumboardAttachments: ScrumboardAttachment[] = [
  {
    id: 1,
    name: 'business-case.jpg',
    extension: 'jpg',
    path: 'assets/img/demo/1.jpg',
    size: '55 KB'
  },
  {
    id: 2,
    name: 'laptop.jpg',
    extension: 'jpg',
    path: 'assets/img/demo/2.jpg',
    size: '62 KB'
  },
  {
    id: 3,
    name: 'how-to.jpg',
    extension: 'jpg',
    path: 'assets/img/demo/3.jpg',
    size: '35 KB'
  },
  {
    id: 4,
    name: 'workplace.jpg',
    extension: 'jpg',
    path: 'assets/img/demo/4.jpg',
    size: '51 KB'
  },
  {
    id: 5,
    name: 'issue-332.jpg',
    extension: 'jpg',
    path: 'assets/img/demo/5.jpg',
    size: '10 KB'
  },
  {
    id: 6,
    name: 'notebook-26.jpg',
    extension: 'jpg',
    path: 'assets/img/demo/6.jpg',
    size: '48 KB'
  },
  {
    id: 7,
    name: 'business-2.jpg',
    extension: 'jpg',
    path: 'assets/img/demo/7.jpg',
    size: '58 KB'
  },
  {
    id: 7,
    name: 'example-67.jpg',
    extension: 'jpg',
    path: 'assets/img/demo/8.jpg',
    size: '87 KB'
  }
];

export const scrumboardUsers: ScrumboardUser[] = [
  {
    name: 'David Smith',
    imageSrc: 'assets/img/avatars/1.jpg'
  },
  {
    name: 'Michael Bolta',
    imageSrc: 'assets/img/avatars/2.jpg'
  },
  {
    name: 'Jenny Zents',
    imageSrc: 'assets/img/avatars/3.jpg'
  },
  {
    name: 'Donald Orisan',
    imageSrc: 'assets/img/avatars/4.jpg'
  },
  {
    name: 'Frank Uhrzeen',
    imageSrc: 'assets/img/avatars/5.jpg'
  },
  {
    name: 'James Blound',
    imageSrc: 'assets/img/avatars/6.jpg'
  },
  {
    name: 'Peter Moffeen',
    imageSrc: 'assets/img/avatars/7.jpg'
  },


];

export const scrumboardComments: ScrumboardComment[] = [
  {
    from: scrumboardUsers[0],
    date: DateTime.local().minus({ days: 2, minutes: 43 }),
    message:
      'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.'
  },
  {
    from: scrumboardUsers[1],
    date: DateTime.local().minus({ days: 4, minutes: 43 }),
    message:
      'A small river named Duden flows by their place and supplies it with the necessary regelialia. It is a paradisematic country, in which roasted parts of sentences fly into your mouth.'
  },
  {
    from: scrumboardUsers[2],
    date: DateTime.local().minus({ days: 1, minutes: 43 }),
    message:
      'Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life One day however a small line of blind text by the name of Lorem Ipsum decided to leave for the far World of Grammar.'
  },
  {
    from: scrumboardUsers[3],
    date: DateTime.local().minus({ days: 0, minutes: 27 }),
    message:
      'The Big Oxmox advised her not to do so, because there were thousands of bad Commas, wild Question Marks and devious Semikoli, but the Little Blind Text didn’t listen.'
  },
  {
    from: scrumboardUsers[4],
    date: DateTime.local().minus({ hour: 2, minutes: 4 }),
    message:
      'When she reached the first hills of the Italic Mountains, she had a last view back on the skyline of her hometown Bookmarksgrove, the headline of Alphabet Village and the subline of her own road, the Line Lane.'
  }
];

export const scrumboardLabels: ScrumboardLabel[] = [
  {
    label: 'High Priority',
    bgClass: 'bg-amber-600',
    textClass: 'text-white'
  },
  {
    label: 'Blocked',
    bgClass: 'bg-red-600',
    textClass: 'text-white'
  },
  {
    label: 'Approved',
    bgClass: 'bg-green-600',
    textClass: 'text-white'
  },
  {
    label: 'Ready',
    bgClass: 'bg-cyan-600',
    textClass: 'text-white'
  },
  {
    label: 'Deployed',
    bgClass: 'bg-purple-600',
    textClass: 'text-white'
  }
];

export const scrumboards: Scrumboard[] = [
  {
    id: 1,
    label: 'Tech Startup Board',
    children: [
      {
        id: 1,
        label: '0. Novos',
        children: [
          {
            id: 12,
            title: 'Create new User Profiles',
            comments: [scrumboardComments[4], scrumboardComments[3]],
            users: [scrumboardUsers[1]],
            responsavel: 'Gabriel Moreno',
            origem: 'Ale'
          },
          {
            id: 14,
            title: 'Improve User Onboarding',
            labels: [scrumboardLabels[0], scrumboardLabels[2]]
          },
        ]
      },
      {
        id: 2,
        label: '1. Abertura',
        children: [
          {
            id: 21,
            title: 'Create Support Center',
            comments: [
              scrumboardComments[4],
              scrumboardComments[2],
              scrumboardComments[1],
              scrumboardComments[0]
            ],
            labels: [scrumboardLabels[0], scrumboardLabels[3]],
            users: [scrumboardUsers[1], scrumboardUsers[0], scrumboardUsers[2]]
          },
          {
            id: 22,
            title: 'Add Forgot Password functionality',
            dueDate: {
              date: DateTime.local().plus({ days: 2 }),
              done: false
            },
            attachments: [scrumboardAttachments[1], scrumboardAttachments[3]],
            users: [scrumboardUsers[0], scrumboardUsers[3]],
            cover: scrumboardAttachments[3]
          },
          {
            id: 23,
            title: 'Win a Design Award',
            labels: [scrumboardLabels[1]]
          },
          {
            id: 24,
            title: 'Create new Design Prototypes',
            dueDate: {
              date: DateTime.local().plus({ days: 7 }),
              done: true
            },
            labels: [scrumboardLabels[0], scrumboardLabels[3]],
            users: [scrumboardUsers[4], scrumboardUsers[1]],
            attachments: [scrumboardAttachments[4], scrumboardAttachments[0]],
            cover: scrumboardAttachments[4]
          }
        ]
      },
      {
        id: 3,
        label: '2. Conexão',
        children: [
          {
            id: 31,
            title: 'Add new Material Design 2 Icons',
            attachments: [
              scrumboardAttachments[1],
              scrumboardAttachments[0],
              scrumboardAttachments[6],
              scrumboardAttachments[2]
            ],
            comments: [scrumboardComments[0]],
            cover: scrumboardAttachments[6]
          },
          {
            id: 32,
            title: 'Improve Dashboard Grid',
            comments: [scrumboardComments[4]],
            users: [scrumboardUsers[2], scrumboardUsers[1], scrumboardUsers[0]]
          },
          {
            id: 33,
            title: 'Use Google Fonts',
            dueDate: {
              date: DateTime.local().plus({ days: 2 }),
              done: false
            },
            labels: [scrumboardLabels[3]],
            attachments: [
              scrumboardAttachments[1],
              scrumboardAttachments[5],
              scrumboardAttachments[2]
            ],
            comments: [
              scrumboardComments[0],
              scrumboardComments[4],
              scrumboardComments[2]
            ],
            users: [scrumboardUsers[0], scrumboardUsers[3], scrumboardUsers[2]],
            cover: scrumboardAttachments[5]
          }
        ]
      },
      {
        id: 4,
        label: '3. Qualificados',
        children: [
          {
            id: 41,
            title: 'Add Meta Description',
            dueDate: {
              date: DateTime.local().plus({ days: 2 }),
              done: false
            },
            labels: [scrumboardLabels[0], scrumboardLabels[2]],
            attachments: [scrumboardAttachments[5], scrumboardAttachments[6]],
            users: [scrumboardUsers[2]]
          },
          {
            id: 42,
            title: 'Redesign Homepage',
            labels: [scrumboardLabels[3]],
            attachments: [scrumboardAttachments[5]],
            comments: [scrumboardComments[4]],
            users: [scrumboardUsers[0], scrumboardUsers[4]]
          },
          {
            id: 43,
            title: 'Work on SEO',
            dueDate: {
              date: DateTime.local().plus({ days: 1 }),
              done: true
            },
            attachments: [scrumboardAttachments[7]],
            cover: scrumboardAttachments[7],
            users: [scrumboardUsers[4]],
            comments: [scrumboardComments[2]]
          },
          {
            id: 44,
            title: 'Create new Side-Navigation',
            attachments: [scrumboardAttachments[0]],
            cover: scrumboardAttachments[0],
            users: [scrumboardUsers[3], scrumboardUsers[2]]
          },
          {
            id: 45,
            title: 'Participate in Design Contest',
            users: [scrumboardUsers[1], scrumboardUsers[0]],
            comments: [scrumboardComments[0]],
            labels: [scrumboardLabels[0]]
          }
        ]
      },
      {
        id: 5,
        label: '4. No show',
        children: [
          {
            id: 46,
            title: 'Add Meta Description',
            dueDate: {
              date: DateTime.local().plus({ days: 2 }),
              done: false
            },
            labels: [scrumboardLabels[0], scrumboardLabels[2]],
            attachments: [scrumboardAttachments[5], scrumboardAttachments[6]],
            users: [scrumboardUsers[2]]
          },
          {
            id: 47,
            title: 'Redesign Homepage',
            labels: [scrumboardLabels[3]],
            attachments: [scrumboardAttachments[5]],
            comments: [scrumboardComments[4]],
            users: [scrumboardUsers[0], scrumboardUsers[4]]
          },
          {
            id: 48,
            title: 'Work on SEO',
            dueDate: {
              date: DateTime.local().plus({ days: 1 }),
              done: true
            },
            attachments: [scrumboardAttachments[7]],
            cover: scrumboardAttachments[7],
            users: [scrumboardUsers[4]],
            comments: [scrumboardComments[2]]
          },
          {
            id: 49,
            title: 'Create new Side-Navigation',
            attachments: [scrumboardAttachments[0]],
            cover: scrumboardAttachments[0],
            users: [scrumboardUsers[3], scrumboardUsers[2]]
          },
          {
            id: 50,
            title: 'Participate in Design Contest',
            users: [scrumboardUsers[1], scrumboardUsers[0]],
            comments: [scrumboardComments[0]],
            labels: [scrumboardLabels[0]]
          }
        ]
      },
      {
        id: 6,
        label: '5. Agendamento',
        children: [
          {
            id: 51,
            title: 'Add Meta Description',
            dueDate: {
              date: DateTime.local().plus({ days: 2 }),
              done: false
            },
            labels: [scrumboardLabels[0], scrumboardLabels[2]],
            attachments: [scrumboardAttachments[5], scrumboardAttachments[6]],
            users: [scrumboardUsers[2]]
          },
          {
            id: 52,
            title: 'Redesign Homepage',
            labels: [scrumboardLabels[3]],
            attachments: [scrumboardAttachments[5]],
            comments: [scrumboardComments[4]],
            users: [scrumboardUsers[0], scrumboardUsers[4]]
          },
          {
            id: 53,
            title: 'Work on SEO',
            dueDate: {
              date: DateTime.local().plus({ days: 1 }),
              done: true
            },
            attachments: [scrumboardAttachments[7]],
            cover: scrumboardAttachments[7],
            users: [scrumboardUsers[4]],
            comments: [scrumboardComments[2]]
          },
          {
            id: 54,
            title: 'Create new Side-Navigation',
            attachments: [scrumboardAttachments[0]],
            cover: scrumboardAttachments[0],
            users: [scrumboardUsers[3], scrumboardUsers[2]]
          },
          {
            id: 55,
            title: 'Participate in Design Contest',
            users: [scrumboardUsers[1], scrumboardUsers[0]],
            comments: [scrumboardComments[0]],
            labels: [scrumboardLabels[0]]
          }
        ]
      },
      {
        id: 7,
        label: '6. Oportunidade',
        children: [
          {
            id: 56,
            title: 'Add Meta Description',
            dueDate: {
              date: DateTime.local().plus({ days: 2 }),
              done: false
            },
            labels: [scrumboardLabels[0], scrumboardLabels[2]],
            attachments: [scrumboardAttachments[5], scrumboardAttachments[6]],
            users: [scrumboardUsers[2]]
          },
          {
            id: 57,
            title: 'Redesign Homepage',
            labels: [scrumboardLabels[3]],
            attachments: [scrumboardAttachments[5]],
            comments: [scrumboardComments[4]],
            users: [scrumboardUsers[0], scrumboardUsers[4]]
          },
          {
            id: 58,
            title: 'Work on SEO',
            dueDate: {
              date: DateTime.local().plus({ days: 1 }),
              done: true
            },
            attachments: [scrumboardAttachments[7]],
            cover: scrumboardAttachments[7],
            users: [scrumboardUsers[4]],
            comments: [scrumboardComments[2]]
          },
          {
            id: 59,
            title: 'Create new Side-Navigation',
            attachments: [scrumboardAttachments[0]],
            cover: scrumboardAttachments[0],
            users: [scrumboardUsers[3], scrumboardUsers[2]]
          },
          {
            id: 60,
            title: 'Participate in Design Contest',
            users: [scrumboardUsers[1], scrumboardUsers[0]],
            comments: [scrumboardComments[0]],
            labels: [scrumboardLabels[0]]
          }
        ]
      }
    ]
  }
];
