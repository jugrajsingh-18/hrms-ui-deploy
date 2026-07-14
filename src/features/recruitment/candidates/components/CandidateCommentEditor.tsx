import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { EditorContent, ReactRenderer, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import Mention from '@tiptap/extension-mention'
import type { SuggestionProps } from '@tiptap/suggestion'
import tippy, { type Instance as TippyInstance } from 'tippy.js'
import 'tippy.js/dist/tippy.css'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  Redo2,
  SendHorizontal,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
} from 'lucide-react'
import type { Editor } from '@tiptap/react'

import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/utils'

type MentionUser = {
  id: string
  label: string
}

type CandidateCommentEditorProps = {
  users: Array<{ id: string; name: string }>
  onSubmit: (commentHtml: string) => void | Promise<void>
  submitting?: boolean
  placeholder?: string
  initialContent?: string
  submitLabel?: string
  submittingLabel?: string
  resetLabel?: string
  onReset?: () => void
}

type MentionListProps = {
  items: MentionUser[]
  command: (item: MentionUser) => void
}

type MentionListRef = {
  onKeyDown: (event: KeyboardEvent) => boolean
}

function normalizeCommentHtml(html: string) {
  return html.trim()
}

function normalizeCommentText(text: string) {
  return text.replace(/[\s\u00a0\u200b-\u200d\ufeff]+/g, '')
}

function hasNonBlankCommentText(text: string) {
  return normalizeCommentText(text).length > 0
}

const MENTION_PAGE_SIZE = 5

const editorRootClassName = cn(
  'overflow-hidden rounded-md border border-border bg-background',
  '[--candidate-comment-link:oklch(0.55_0.22_260)] dark:[--candidate-comment-link:oklch(0.72_0.16_255)]',
  '[&_.ProseMirror]:max-h-56 [&_.ProseMirror]:min-h-56 [&_.ProseMirror]:overflow-y-auto [&_.ProseMirror]:px-4 [&_.ProseMirror]:py-3.5 [&_.ProseMirror]:text-foreground [&_.ProseMirror]:outline-none',
  '[&_.ProseMirror]:[scrollbar-color:var(--scrollbar-thumb)_var(--scrollbar-track)] [&_.ProseMirror]:[scrollbar-width:thin]',
  '[&_.ProseMirror::-webkit-scrollbar]:w-[14px] [&_.ProseMirror::-webkit-scrollbar-track]:bg-[var(--scrollbar-track)]',
  '[&_.ProseMirror::-webkit-scrollbar-thumb]:rounded-full [&_.ProseMirror::-webkit-scrollbar-thumb]:border-[3px] [&_.ProseMirror::-webkit-scrollbar-thumb]:border-solid [&_.ProseMirror::-webkit-scrollbar-thumb]:border-[var(--scrollbar-track)] [&_.ProseMirror::-webkit-scrollbar-thumb]:bg-[var(--scrollbar-thumb)]',
  '[&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left [&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0 [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-muted-foreground [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]',
  '[&_.ProseMirror_h1]:my-2 [&_.ProseMirror_h1]:text-2xl [&_.ProseMirror_h1]:font-normal [&_.ProseMirror_h1]:leading-[1.3]',
  '[&_.ProseMirror_h2]:my-2 [&_.ProseMirror_h2]:text-xl [&_.ProseMirror_h2]:font-normal [&_.ProseMirror_h2]:leading-[1.35]',
  '[&_.ProseMirror_h3]:my-2 [&_.ProseMirror_h3]:text-lg [&_.ProseMirror_h3]:font-normal [&_.ProseMirror_h3]:leading-[1.4]',
  '[&_.ProseMirror_h4]:my-2 [&_.ProseMirror_h4]:text-base [&_.ProseMirror_h4]:font-normal [&_.ProseMirror_h4]:leading-[1.45]',
  '[&_.ProseMirror_ul]:my-2 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-7',
  '[&_.ProseMirror_ol]:my-2 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-7',
  '[&_.ProseMirror_ul_ul]:list-[circle] [&_.ProseMirror_ol_ul]:list-[circle]',
  '[&_.ProseMirror_ul_ol]:list-[lower-alpha] [&_.ProseMirror_ol_ol]:list-[lower-alpha]',
  '[&_.ProseMirror_li]:my-1 [&_.ProseMirror_li]:list-item [&_.ProseMirror_li]:pl-1 [&_.ProseMirror_li>p]:m-0',
  '[&_.ProseMirror_a]:text-[var(--candidate-comment-link)] [&_.ProseMirror_a]:underline',
  '[&_.ProseMirror_.mention]:rounded-md [&_.ProseMirror_.mention]:bg-transparent [&_.ProseMirror_.mention]:p-0 [&_.ProseMirror_.mention]:font-semibold [&_.ProseMirror_.mention]:text-[var(--candidate-comment-link)] [&_.ProseMirror_.mention]:[box-decoration-break:clone]',
)

function applyMentionPopupClasses(instance: TippyInstance) {
  const box = instance.popper.querySelector('.tippy-box')
  const content = instance.popper.querySelector('.tippy-content')
  const arrow = instance.popper.querySelector('.tippy-arrow')

  box?.classList.add('!border-0', '!bg-transparent', '!text-popover-foreground', '!shadow-none', '!outline-none')
  content?.classList.add('!p-0')
  arrow?.classList.add('!text-popover')
}

const MentionList = forwardRef<MentionListRef, MentionListProps>(({ items, command }, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const hasItems = items.length > 0

  const selectItem = useCallback(
    (index: number) => {
      const item = items[index]
      if (item) {
        command(item)
      }
    },
    [command, items],
  )

  const updateSelectedIndex = useCallback(
    (nextIndex: number) => {
      if (!hasItems) {
        setSelectedIndex(0)
        return
      }

      const boundedIndex = Math.max(0, Math.min(nextIndex, items.length - 1))
      setSelectedIndex(boundedIndex)
      itemRefs.current[boundedIndex]?.scrollIntoView({ block: 'nearest' })
    },
    [hasItems, items.length],
  )

  useEffect(() => {
    setSelectedIndex(0)
    itemRefs.current = itemRefs.current.slice(0, items.length)
  }, [items])

  useImperativeHandle(
    ref,
    () => ({
      onKeyDown: (event: KeyboardEvent) => {
        if (!hasItems) {
          return false
        }

        if (event.key === 'ArrowDown') {
          event.preventDefault()
          updateSelectedIndex(selectedIndex + 1)
          return true
        }

        if (event.key === 'ArrowUp') {
          event.preventDefault()
          updateSelectedIndex(selectedIndex - 1)
          return true
        }

        if (event.key === 'PageDown') {
          event.preventDefault()
          updateSelectedIndex(selectedIndex + MENTION_PAGE_SIZE)
          return true
        }

        if (event.key === 'PageUp') {
          event.preventDefault()
          updateSelectedIndex(selectedIndex - MENTION_PAGE_SIZE)
          return true
        }

        if (event.key === 'Home') {
          event.preventDefault()
          updateSelectedIndex(0)
          return true
        }

        if (event.key === 'End') {
          event.preventDefault()
          updateSelectedIndex(items.length - 1)
          return true
        }

        if (event.key === 'Enter' || event.key === 'Tab') {
          event.preventDefault()
          selectItem(selectedIndex)
          return true
        }

        return false
      },
    }),
    [hasItems, items.length, selectItem, selectedIndex, updateSelectedIndex],
  )

  return (
    <div className="max-h-[220px] min-w-[190px] overflow-y-auto rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-[0_10px_28px_color-mix(in_oklch,var(--foreground)_14%,transparent)]">
      {!hasItems ? (
        <div className="rounded-md px-3 py-2 text-sm leading-5 text-muted-foreground">No users found</div>
      ) : (
        items.map((item, index) => (
          <button
            key={item.id}
            ref={(element) => {
              itemRefs.current[index] = element
            }}
            type="button"
            className={cn(
              'block w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm leading-5 text-popover-foreground',
              'hover:bg-muted hover:text-foreground',
              index === selectedIndex && 'bg-muted text-foreground',
            )}
            onMouseDown={(event) => {
              event.preventDefault()
              command(item)
            }}
            onMouseEnter={() => updateSelectedIndex(index)}
          >
            {item.label}
          </button>
        ))
      )}
    </div>
  )
})

MentionList.displayName = 'MentionList'

function ToolbarButton({
  active,
  onClick,
  children,
  title,
  disabled,
}: {
  active?: boolean
  onClick: () => void
  children: React.ReactNode
  title: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      title={title}
      aria-pressed={active}
      onClick={onClick}
      onMouseDown={(event) => event.preventDefault()}
      disabled={disabled}
      className={cn(
        'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40',
        active && 'bg-muted text-foreground',
      )}
    >
      {children}
    </button>
  )
}

export function CandidateCommentEditor({
  users,
  onSubmit,
  submitting = false,
  placeholder = 'Write a comment... Use @ to mention users',
  initialContent = '',
  submitLabel = 'Post Comment',
  submittingLabel = 'Posting...',
  resetLabel = 'Reset',
  onReset,
}: CandidateCommentEditorProps) {
  const [hasContent, setHasContent] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [validationError, setValidationError] = useState('')
  const [, setToolbarRevision] = useState(0)
  const [historyActions, setHistoryActions] = useState({ canUndo: false, canRedo: false })
  const [linkDialogOpen, setLinkDialogOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const userEditedRef = useRef(false)
  const suppressHistoryTrackingRef = useRef(false)
  const mentionUsers = useMemo(
    () => users.map((user) => ({ id: user.id, label: user.name })),
    [users],
  )

  const refreshEditorState = useCallback(
    (nextEditor: Editor, options?: { resetHistoryActions?: boolean }) => {
      const nextHasContent = hasNonBlankCommentText(nextEditor.getText())
      setHasContent(nextHasContent)
      setHasChanges(normalizeCommentHtml(nextEditor.getHTML()) !== normalizeCommentHtml(initialContent))
      if (nextHasContent) {
        setValidationError('')
      }
      setToolbarRevision((revision) => revision + 1)

      if (options?.resetHistoryActions) {
        setHistoryActions({ canUndo: false, canRedo: false })
        return
      }

      setHistoryActions({
        canUndo: !submitting && userEditedRef.current && nextEditor.can().undo(),
        canRedo: !submitting && userEditedRef.current && nextEditor.can().redo(),
      })
    },
    [initialContent, submitting],
  )

  const mentionSuggestion = useMemo(
    () => ({
      items: ({ query }: { query: string }) =>
        mentionUsers
          .filter((user) => user.label.toLowerCase().includes(query.toLowerCase())),
      render: () => {
        let component: ReactRenderer<MentionListRef> | null = null
        let popup: TippyInstance[] | null = null

        return {
          onStart: (props: SuggestionProps<MentionUser>) => {
            component = new ReactRenderer(MentionList, {
              props,
              editor: props.editor,
            })

            if (!props.clientRect) {
              return
            }

            popup = tippy('body', {
              getReferenceClientRect: props.clientRect as () => DOMRect,
              appendTo: () => document.body,
              content: component.element,
              showOnCreate: true,
              interactive: true,
              trigger: 'manual',
              placement: 'bottom-start',
              theme: 'candidate-mentions',
              arrow: false,
              maxWidth: 'none',
              offset: [0, 6],
              onMount: applyMentionPopupClasses,
            })
          },
          onUpdate(props: SuggestionProps<MentionUser>) {
            component?.updateProps(props)
            if (!props.clientRect) {
              return
            }
            popup?.[0]?.setProps({
              getReferenceClientRect: props.clientRect as () => DOMRect,
            })
          },
          onKeyDown(props: { event: KeyboardEvent }) {
            if (props.event.key === 'Escape') {
              popup?.[0]?.hide()
              return true
            }
            return component?.ref?.onKeyDown(props.event) ?? false
          },
          onExit() {
            popup?.[0]?.destroy()
            component?.destroy()
          },
        }
      },
    }),
    [mentionUsers],
  )

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4],
        },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
      }),
      Placeholder.configure({
        placeholder,
      }),
      Mention.configure({
        HTMLAttributes: {
          class: 'mention',
        },
        suggestion: {
          ...mentionSuggestion,
          char: '@',
        },
      }),
    ],
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none text-foreground',
      },
    },
    onCreate: ({ editor }) => {
      userEditedRef.current = false
      refreshEditorState(editor, { resetHistoryActions: true })
    },
    onUpdate: ({ editor }) => {
      if (!suppressHistoryTrackingRef.current) {
        userEditedRef.current = true
      }
      refreshEditorState(editor)
    },
    onSelectionUpdate: ({ editor }) => {
      refreshEditorState(editor)
    },
    onTransaction: ({ editor }) => {
      refreshEditorState(editor)
    },
    content: initialContent,
  })

  useEffect(() => {
    if (!editor) return
    editor.setEditable(!submitting)
    refreshEditorState(editor)
  }, [editor, refreshEditorState, submitting])

  useEffect(() => {
    if (!editor) return
    if (editor.getHTML() === initialContent) return

    suppressHistoryTrackingRef.current = true
    editor.commands.setContent(initialContent)
    suppressHistoryTrackingRef.current = false
    userEditedRef.current = false
    refreshEditorState(editor, { resetHistoryActions: true })
  }, [editor, initialContent, refreshEditorState])

  const setLink = useCallback(() => {
    if (!editor) return

    const previousUrl = editor.getAttributes('link').href as string | undefined
    setLinkUrl(previousUrl ?? '')
    setLinkDialogOpen(true)
  }, [editor])

  const closeLinkDialog = useCallback(() => {
    setLinkDialogOpen(false)
    setLinkUrl('')
    editor?.commands.focus()
  }, [editor])

  const applyLink = useCallback(() => {
    if (!editor) return

    const nextUrl = linkUrl.trim()
    if (!nextUrl) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      closeLinkDialog()
      return
    }

    const urlWithProtocol = /^[a-z][a-z\d+.-]*:/i.test(nextUrl) ? nextUrl : `https://${nextUrl}`
    const linkText = nextUrl
    const { empty } = editor.state.selection
    const isEditingExistingLink = editor.isActive('link')

    if (empty) {
      let linkCommand = editor.chain().focus()
      if (isEditingExistingLink) {
        linkCommand = linkCommand.extendMarkRange('link')
      }

      linkCommand
        .insertContent({
          type: 'text',
          text: linkText,
          marks: [
            {
              type: 'link',
              attrs: { href: urlWithProtocol },
            },
          ],
        })
        .run()
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href: urlWithProtocol }).run()
    }
    closeLinkDialog()
  }, [closeLinkDialog, editor, linkUrl])

  const removeLink = useCallback(() => {
    if (!editor) return
    editor.chain().focus().extendMarkRange('link').unsetLink().run()
    closeLinkDialog()
  }, [closeLinkDialog, editor])

  const handleLinkDialogKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault()
        applyLink()
        return
      }

      if (event.key === 'Escape') {
        event.preventDefault()
        closeLinkDialog()
        return
      }
    },
    [applyLink, closeLinkDialog],
  )

  useEffect(() => {
    if (!linkDialogOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeLinkDialog()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [closeLinkDialog, linkDialogOpen])

  const handleSubmit = useCallback(async () => {
    if (!editor || submitting) return

    const html = editor.getHTML().trim()
    const text = editor.getText()
    if (!hasNonBlankCommentText(text)) {
      setValidationError('Comment should not allow blank spaces only.')
      editor.commands.focus()
      return
    }

    await onSubmit(html)
    setValidationError('')
    suppressHistoryTrackingRef.current = true
    editor.commands.clearContent()
    suppressHistoryTrackingRef.current = false
    userEditedRef.current = false
    refreshEditorState(editor, { resetHistoryActions: true })
  }, [editor, onSubmit, refreshEditorState, submitting])

  const handleReset = useCallback(() => {
    if (!editor || submitting) return
    if (onReset) {
      onReset()
      return
    }
    suppressHistoryTrackingRef.current = true
    editor.commands.clearContent()
    suppressHistoryTrackingRef.current = false
    userEditedRef.current = false
    setValidationError('')
    editor.commands.focus()
    refreshEditorState(editor, { resetHistoryActions: true })
  }, [editor, onReset, refreshEditorState, submitting])

  if (!editor) {
    return null
  }

  return (
    <div className={editorRootClassName}>
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/40 p-2">
        {([1, 2, 3, 4] as const).map((level) => (
          <ToolbarButton
            key={level}
            title={`Heading ${level}`}
            disabled={submitting}
            active={editor.isActive('heading', { level })}
            onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
          >
            H{level}
          </ToolbarButton>
        ))}

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarButton
          title="Bold"
          disabled={submitting}
          active={editor.isActive('bold')}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Italic"
          disabled={submitting}
          active={editor.isActive('italic')}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Underline"
          disabled={submitting}
          active={editor.isActive('underline')}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Strikethrough"
          disabled={submitting}
          active={editor.isActive('strike')}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough className="size-4" />
        </ToolbarButton>

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarButton
          title="Align left"
          disabled={submitting}
          active={editor.isActive({ textAlign: 'left' })}
          onClick={() =>
            editor.isActive({ textAlign: 'left' })
              ? editor.chain().focus().unsetTextAlign().run()
              : editor.chain().focus().setTextAlign('left').run()
          }
        >
          <AlignLeft className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Align center"
          disabled={submitting}
          active={editor.isActive({ textAlign: 'center' })}
          onClick={() =>
            editor.isActive({ textAlign: 'center' })
              ? editor.chain().focus().unsetTextAlign().run()
              : editor.chain().focus().setTextAlign('center').run()
          }
        >
          <AlignCenter className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Align right"
          disabled={submitting}
          active={editor.isActive({ textAlign: 'right' })}
          onClick={() =>
            editor.isActive({ textAlign: 'right' })
              ? editor.chain().focus().unsetTextAlign().run()
              : editor.chain().focus().setTextAlign('right').run()
          }
        >
          <AlignRight className="size-4" />
        </ToolbarButton>

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarButton
          title="Bullet list"
          disabled={submitting}
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Numbered list"
          disabled={submitting}
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="size-4" />
        </ToolbarButton>

        <span className="mx-1 h-5 w-px bg-border" />

        <ToolbarButton
          title="Undo"
          disabled={submitting || !historyActions.canUndo}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Redo"
          disabled={submitting || !historyActions.canRedo}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 className="size-4" />
        </ToolbarButton>
        <ToolbarButton title="Insert link" disabled={submitting} active={editor.isActive('link')} onClick={setLink}>
          <Link2 className="size-4" />
        </ToolbarButton>
      </div>

      <EditorContent editor={editor} />

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background px-3 py-4">
        <p className="min-h-5 text-sm font-medium text-destructive">{validationError}</p>
        <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 px-4"
          onClick={handleReset}
          disabled={submitting || (!hasContent && !onReset)}
        >
          {resetLabel}
        </Button>
        <Button
          type="button"
          size="sm"
          className="h-9 px-4"
          onClick={handleSubmit}
          disabled={submitting || !hasContent || !hasChanges}
        >
          <SendHorizontal className="size-4 fill-current" />
          {submitting ? submittingLabel : submitLabel}
        </Button>
        </div>
      </div>

      {linkDialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/35 px-4">
          <div className="w-full max-w-md rounded-lg border border-border bg-popover p-5 text-popover-foreground shadow-2xl">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-foreground">Insert Link</h3>
              <p className="text-sm text-muted-foreground">Add a URL to the selected text.</p>
            </div>

            <label className="mt-4 block text-sm font-medium text-foreground" htmlFor="candidate-comment-link-url">
              URL
            </label>
            <input
              id="candidate-comment-link-url"
              className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/30"
              value={linkUrl}
              onChange={(event) => setLinkUrl(event.target.value)}
              onKeyDown={handleLinkDialogKeyDown}
              autoFocus
              placeholder="https://example.com"
            />

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {editor.isActive('link') ? (
                <Button type="button" variant="destructive" onClick={removeLink}>
                  Remove Link
                </Button>
              ) : null}
              <Button type="button" variant="outline" onClick={closeLinkDialog}>
                Cancel
              </Button>
              <Button type="button" onClick={applyLink}>
                Apply Link
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
