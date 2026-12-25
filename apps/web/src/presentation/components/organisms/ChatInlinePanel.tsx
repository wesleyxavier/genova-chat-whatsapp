import type { UseWebChatResult } from '../../hooks/useWebChat';
import { ChatConversation } from './ChatConversation';

export interface ChatInlinePanelProps {
  chat: UseWebChatResult;
}

export function ChatInlinePanel({ chat }: ChatInlinePanelProps) {
  return (
    <aside
      aria-label="WebChat"
      className="hidden lg:flex lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)] lg:min-h-[540px] lg:max-h-[720px] flex-col overflow-hidden rounded-2xl border border-[#DDE3DF] bg-white shadow-card"
    >
      <ChatConversation chat={chat} />
    </aside>
  );
}
