import type { ChatMessage, QuickReplyOption, ReplyBlock } from '../../../domain/entities/chat';
import { useI18n } from '../../../i18n/useI18n';
import { HandoffContactCard } from './HandoffContactCard';
import { QuickReplyGroup } from './QuickReplyGroup';

export interface ChatMessageBubbleProps {
  message: ChatMessage;
  disableQuickReplies?: boolean;
  onSelectQuickReply: (option: QuickReplyOption) => void;
}

function renderBlock(
  block: ReplyBlock,
  index: number,
  disableQuickReplies: boolean,
  onSelectQuickReply: (option: QuickReplyOption) => void,
) {
  switch (block.type) {
    case 'text':
      return (
        <p key={`text-${index}`} className="whitespace-pre-line text-[0.8125rem] leading-[1.45]">
          {block.text}
        </p>
      );
    case 'quick_replies':
      return (
        <QuickReplyGroup
          key={`qr-${index}`}
          prompt={block.prompt}
          options={block.options}
          disabled={disableQuickReplies}
          onSelect={onSelectQuickReply}
        />
      );
    case 'contact_card':
      return (
        <HandoffContactCard
          key={`card-${index}`}
          name={block.name}
          phone={block.phone}
          waUrl={block.waUrl}
          description={block.description}
        />
      );
  }
}

export function ChatMessageBubble({
  message,
  disableQuickReplies = false,
  onSelectQuickReply,
}: ChatMessageBubbleProps) {
  const { t } = useI18n();

  if (message.role === 'user') {
    return (
      <div className="flex flex-col items-end gap-1">
        <span className="sr-only">{t.chat.userLabel}</span>
        <div className="max-w-[82%] rounded-[14px] rounded-br-[4px] bg-[#2F7D5B] px-3 py-2 text-[0.8125rem] leading-[1.4] text-white shadow-[0_3px_8px_rgba(14,84,46,0.18)]">
          {message.text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <span className="sr-only">{t.chat.botLabel}</span>
      <div className="flex w-full max-w-[92%] flex-col gap-2.5 rounded-[14px] rounded-bl-[4px] border border-[#E3ECE6] bg-white px-3 py-2.5 text-[0.8125rem] leading-[1.45] text-[#1A2420] shadow-[0_2px_6px_rgba(14,84,46,0.04)]">
        {(message.blocks ?? []).map((block, index) =>
          renderBlock(block, index, disableQuickReplies, onSelectQuickReply),
        )}
      </div>
    </div>
  );
}
