import type { ComponentBody } from 'octane'

import Favorite from './basic/Favorite.btsx'
import Albums from './moderate/Albums.btsx'
import TravelJournal from './advanced/TravelJournal.btsx'
import BoardingPass from './advanced/BoardingPass.btsx'
import Mosaic from './advanced/Mosaic.btsx'
import PageStack from './advanced/PageStack.btsx'
import PrintStack from './advanced/PrintStack.btsx'
import Dashboard from './advanced/Dashboard.btsx'
import ProductMorph from './advanced/ProductMorph.btsx'
import SwipeDeck from './advanced/SwipeDeck.btsx'
import TaskBoard from './advanced/TaskBoard.btsx'
import ThemeReveal from './advanced/ThemeReveal.btsx'
import Wizard from './advanced/Wizard.btsx'
import Counter from './basic/Counter.btsx'
import SortList from './basic/SortList.btsx'
import Tabs from './basic/Tabs.btsx'
import Toasts from './basic/Toasts.btsx'
import ToggleCard from './basic/ToggleCard.btsx'
import ExpandCard from './moderate/ExpandCard.btsx'
import FilterList from './moderate/FilterList.btsx'
import Lightbox from './moderate/Lightbox.btsx'
import Routes from './moderate/Routes.btsx'
import SuspenseProfile from './moderate/SuspenseProfile.btsx'

export type TierId = 'basic' | 'moderate' | 'advanced'

export interface Demo {
  id: string
  title: string
  blurb: string
  /** The props and APIs this demo leans on — rendered as chips. */
  apis: string[]
  /** Where the pattern comes from in the VT_* guides, or `new` for additions. */
  origin: string
  file: string
  component: ComponentBody
}

export interface Tier {
  id: TierId
  label: string
  demos: Demo[]
}

const demo = (file: string, component: ComponentBody, meta: Omit<Demo, 'file' | 'component'>): Demo => ({
  ...meta,
  file,
  component
})

export const TIERS: Tier[] = [
  {
    id: 'basic',
    label: 'basic',
    demos: [
      demo('./basic/Counter.btsx', Counter, {
        id: 'counter',
        title: 'Rolling counter',
        blurb: 'Use + and − to change the count. The transition type tells the digits which way to roll.',
        apis: ['update', 'addTransitionType', 'class map'],
        origin: 'VT_MOD §1 · text morph'
      }),
      demo('./basic/Favorite.btsx', Favorite, {
        id: 'favorite',
        title: 'Like button',
        blurb: 'Tap the heart to like or unlike. The heart springs back into place as the count rolls up or down.',
        apis: ['update', 'addTransitionType', 'keyframes'],
        origin: 'new'
      }),
      demo('./basic/ToggleCard.btsx', ToggleCard, {
        id: 'toggle-card',
        title: 'Card morph',
        blurb:
          'Open the postcard and close it again. The picture and title each have a shared name so they can move independently of the frame.',
        apis: ['share', 'addTransitionType', 'grow / unfold', 'nested boundaries'],
        origin: 'VT_beast §1 · simple view transition'
      }),
      demo('./basic/Tabs.btsx', Tabs, {
        id: 'tabs',
        title: 'Sliding tabs',
        blurb: 'Switch tabs to move the underline. The new panel slides in from the direction of your selection.',
        apis: ['share', 'addTransitionType', 'update map'],
        origin: 'VT_MOD §2 · tabs'
      }),
      demo('./basic/Toasts.btsx', Toasts, {
        id: 'toasts',
        title: 'Notifications',
        blurb:
          'Send a notification or dismiss one. The same pop animation handles both actions while the other messages settle into place.',
        apis: ['enter', 'exit', 'custom class'],
        origin: 'VT_MOD §7 · custom choreography'
      }),
      demo('./basic/SortList.btsx', SortList, {
        id: 'sort-list',
        title: 'List reorder',
        blurb:
          'Sort the list by name, role, or year. The row numbers stay in place as each person moves to a new position.',
        apis: ['name per item', 'update per row', 'image-pair'],
        origin: 'VT_beast §3 · list reordering'
      })
    ]
  },
  {
    id: 'moderate',
    label: 'moderate',
    demos: [
      demo('./moderate/Albums.btsx', Albums, {
        id: 'player',
        title: 'Album browser',
        blurb:
          'Pick a cover. It grows into the featured slot as the previous album slides back into the collection.',
        apis: ['share', 'grow / shrink', 'enter / exit'],
        origin: 'new'
      }),
      demo('./moderate/ExpandCard.btsx', ExpandCard, {
        id: 'expand-card',
        title: 'Expanding cards',
        blurb:
          'Select a card to bring it to the front. Its neighbors stretch to fill the space. Select it again to restore the row.',
        apis: ['update per role', 'nested share', 'text-zoom', 'round-*'],
        origin: 'VT_MOD §3 · expandable card'
      }),
      demo('./moderate/Lightbox.btsx', Lightbox, {
        id: 'lightbox',
        title: 'Image gallery',
        blurb:
          'Open a thumbnail to expand it while the backdrop fades in. Click the image or press Escape to return it to its slot.',
        apis: ['share grow / shrink', 'enter / exit fade', 'round-12'],
        origin: 'VT_MOD §4 · image gallery'
      }),
      demo('./moderate/FilterList.btsx', FilterList, {
        id: 'filter-list',
        title: 'Live filter',
        blurb:
          'Type a few letters. Matches rise into view, other names sink away, and the remaining items slide into their new positions.',
        apis: ['enter', 'exit', 'update', 'empty'],
        origin: 'VT_MOD §5 · filterable list'
      }),
      demo('./moderate/Routes.btsx', Routes, {
        id: 'routes',
        title: 'Page navigation',
        blurb:
          'Choose a page or use the arrows. The incoming and outgoing pages slide in the direction you travel.',
        apis: ['addTransitionType', 'enter map', 'exit map'],
        origin: 'VT_MOD §6 · SPA route transitions'
      }),
      demo('./moderate/SuspenseProfile.btsx', SuspenseProfile, {
        id: 'suspense',
        title: 'Async profile',
        blurb:
          'Choose a name. The current profile stays visible while the next one loads, then the portrait opens and the details appear line by line.',
        apis: ['useTransition', 'try / pending', 'keyed enter / exit', 'stagger classes'],
        origin: 'VT_MOD §8 · async suspense'
      })
    ]
  },
  {
    id: 'advanced',
    label: 'advanced',
    demos: [
      demo('./advanced/TravelJournal.btsx', TravelJournal, {
        id: 'journal',
        title: 'Travel journal',
        blurb: 'Swipe across the landscape or use the arrows to turn the page. The image wipes in from the direction of travel as the title and caption rise in sequence.',
        apis: ['addTransitionType', 'clip-path', 'staggered text'],
        origin: 'new'
      }),
      demo('./advanced/BoardingPass.btsx', BoardingPass, {
        id: 'pass',
        title: 'Boarding pass',
        blurb: 'Open a flight and return to the list. The airport codes travel with the aircraft while the ticket opens along the perforation.',
        apis: ['share', 'text-zoom', 'perspective'],
        origin: 'new'
      }),
      demo('./advanced/Mosaic.btsx', Mosaic, {
        id: 'mosaic',
        title: 'Mosaic layouts',
        blurb: 'Switch layouts or tap any print to bring it into focus. The other prints flow into a strip below it. Tap the featured print to return to the grid.',
        apis: ['CSS grid', 'onUpdate', 'updateTiming'],
        origin: 'new'
      }),
      demo('./advanced/PageStack.btsx', PageStack, {
        id: 'pages',
        title: 'Page stack',
        blurb: 'Open a category and choose a preference, then navigate back. The previous page recedes behind the new one. Settings only change inside this demo.',
        apis: ['addTransitionType', 'stack-push', 'stack-pop'],
        origin: 'new'
      }),
      demo('./advanced/PrintStack.btsx', PrintStack, {
        id: 'stack',
        title: 'Print stack',
        blurb:
          'Spread the prints into a grid, then stack them again. Each print keeps its name and starts moving just after its neighbor.',
        apis: ['onUpdate', 'getAnimations', 'updateTiming'],
        origin: 'new'
      }),
      demo('./advanced/ThemeReveal.btsx', ThemeReveal, {
        id: 'theme-reveal',
        title: 'Theme reveal',
        blurb:
          'Click anywhere on the circle to change the theme. A circular mask expands from that point to cover the whole page.',
        apis: ['addTransitionType', ':active-view-transition-type', 'root'],
        origin: 'VT_MOD §9 · dark mode reveal'
      }),
      demo('./advanced/ProductMorph.btsx', ProductMorph, {
        id: 'product-morph',
        title: 'Add to bag',
        blurb:
          'Choose a product, then add it to the bag. A copy of its picture shrinks, rises to the top, and slides into the bag.',
        apis: ['share × 4', 'text-zoom', 'onShare path', 'flushSync', 'bump / late'],
        origin: 'VT_ADV §1 · multi-shared element'
      }),
      demo('./advanced/TaskBoard.btsx', TaskBoard, {
        id: 'task-board',
        title: 'Task board',
        blurb:
          'Sort by title or priority, or click a task to advance it. A short delay based on the row index makes the cards move in sequence.',
        apis: ['onUpdate', 'ViewTransitionInstance', 'getAnimations'],
        origin: 'VT_ADV §2 · staggered list'
      }),
      demo('./advanced/SwipeDeck.btsx', SwipeDeck, {
        id: 'swipe-deck',
        title: 'Swipe deck',
        blurb:
          'Drag left to skip a destination or right to keep it. The card flies out from the release point and the next card steps forward.',
        apis: ['pointer events', 'exit map', 'deck-up / deck-in', 'layering'],
        origin: 'VT_ADV §4 · gesture-driven'
      }),
      demo('./advanced/Wizard.btsx', Wizard, {
        id: 'wizard',
        title: 'Step indicator',
        blurb:
          'Pick an answer and continue. The question slides away as the answer moves into the summary. Go back to reverse the sequence.',
        apis: ['enter / exit maps', 'w1–w5 waits', 'portal-to / portal-from', 'addTransitionType'],
        origin: 'VT_MOD §10 · VT_ADV §5'
      }),
      demo('./advanced/Dashboard.btsx', Dashboard, {
        id: 'dashboard',
        title: 'Dashboard',
        blurb:
          'Switch between grid, list, and table, then open a provider. The same names keep each label and value connected across layouts.',
        apis: ['grid / list / table', 'details via share', 'text-zoom', 'CSS width transition'],
        origin: 'VT_ADV §6 · nested orchestration'
      })
    ]
  }
]

export const DEMO_COUNT = TIERS.reduce((total, tier) => total + tier.demos.length, 0)
