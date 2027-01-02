import { useState } from 'react'
import CommandPalette from '../components/CommandPalette'
import { usePageContext } from '../hooks/usePageContext'
import type { WorkCard } from '../hooks/useWorkIndex'
import '../v7/palette.css'
import { PAGES } from './Nav'

const COMMANDS = PAGES.map(([label, to]) => ({ label, to }))

/** ⌘K: search and the chat. In a file of its own so that it loads after the page. */
export default function Palette({ open, onOpenChange, cards }: { open: boolean; onOpenChange: (open: boolean) => void; cards: WorkCard[] }) {
  const [mode, setMode] = useState<'search' | 'chat'>('search')
  const context = usePageContext(cards, null)
  return <CommandPalette open={open} onOpenChange={onOpenChange} cards={cards} pageContext={context} initialMode={mode} onModeChange={setMode} pages={COMMANDS} />
}
