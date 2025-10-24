import { ScrumboardUser } from 'src/app/pages/crm/scrumboard/interfaces/scrumboard-user.interface';
import { ScrumboardLabel } from 'src/app/pages/crm/scrumboard/interfaces/scrumboard-label.interface';
import { Scrumboard } from 'src/app/pages/crm/scrumboard/interfaces/scrumboard.interface';
import { DateTime } from 'luxon';
import { ScrumboardAttachment } from 'src/app/pages/crm/scrumboard/interfaces/scrumboard-attachment.interface';
import { ScrumboardComment } from 'src/app/pages/crm/scrumboard/interfaces/scrumboard-comment.interface';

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
            id: 1,
            title: 'Create new User Profiles',
            responsavel: 'Gabriel Moreno',
            origem: 'Ale',
            telefone: '61998093711',
            valor: 'R$ 60.000.000,00',
            dataCadastro: '25/07/2025',
            ultmContato: '14/08/2025 15:10',
            idCol: 1,
            cor: "#ff0000"
          },
        ]
      },
      {
        id: 2,
        label: '1. Abertura',
        children: [
          {
            id: 2,
            title: 'TESTE TESTE',
            responsavel: 'Arthur Maciel',
            origem: 'Ale',
            telefone: '4897469834',
            valor: 'R$ 0,00',
            dataCadastro: '17/07/2025',
            ultmContato: '04/08/2025 15:10',
            idCol: 2

          },
        ]
      },
      {
        id: 3,
        label: '2. Conexão',
        children: [
          {
            id: 3,
            title: 'TESTE PEDRO',
            responsavel: 'Rodrigo Oliveira',
            origem: 'Ale',
            telefone: '78945643',
            valor: 'R$ 40.000.000,00',
            dataCadastro: '25/05/2025',
            ultmContato: '18/08/2025 15:10',
            idCol: 3

          },
        ]
      },
      {
        id: 4,
        label: '3. Qualificados',
        children: [
          {
            id: 4,
            title: 'Create new User Profiles',
            responsavel: 'Gabriel Moreno',
            origem: 'Ale',
            telefone: '61998093711',
            valor: 'R$ 60.000.000,00',
            dataCadastro: '25/07/2025',
            ultmContato: '14/08/2025 15:10',
            idCol: 4

          },
        ]
      },
      {
        id: 5,
        label: '4. No show',
        children: [
          {
            id: 5,
            title: 'Create new User Profiles',
            responsavel: 'Gabriel Moreno',
            origem: 'Ale',
            telefone: '61998093711',
            valor: 'R$ 60.000.000,00',
            dataCadastro: '25/07/2025',
            ultmContato: '14/08/2025 15:10',
            idCol: 5

          },
        ]
      },
      {
        id: 6,
        label: '5. Agendamento',
        children: [
          {
            id: 6,
            title: 'Create new User Profiles',
            responsavel: 'Gabriel Moreno',
            origem: 'Ale',
            telefone: '61998093711',
            valor: 'R$ 60.000.000,00',
            dataCadastro: '25/07/2025',
            ultmContato: '14/08/2025 15:10',
            idCol: 6

          },
        ]
      },
      {
        id: 7,
        label: '6. Oportunidade',
        children: [
          {
            id: 7,
            title: 'Create new User Profiles',
            responsavel: 'Gabriel Moreno',
            origem: 'Ale',
            telefone: '61998093711',
            valor: 'R$ 60.000.000,00',
            dataCadastro: '25/07/2025',
            ultmContato: '14/08/2025 15:10',
            idCol: 7

          },
        ]
      }
    ]
  }
];
