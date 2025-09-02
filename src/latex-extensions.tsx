import { Node, mergeAttributes, nodeInputRule } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import katex from 'katex'
import React, { useState, useEffect, useRef } from 'react'

// Inline LaTeX Node Component
const InlineLaTeXComponent = ({ node, updateAttributes, deleteNode, editor }: any) => {
  const [isEditing, setIsEditing] = useState(false)
  const [latex, setLatex] = useState(node.attrs.latex || '')
  const [rendered, setRendered] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      const html = katex.renderToString(latex, { 
        throwOnError: false,
        displayMode: false
      })
      setRendered(html)
    } catch (error) {
      setRendered('Invalid LaTeX')
    }
  }, [latex])

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isEditing])

  const handleSave = () => {
    updateAttributes({ latex })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setLatex(node.attrs.latex || '')
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  if (isEditing) {
    return (
      <span className="math-editor" style={{ display: 'inline-block', position: 'relative' }}>
        <input
          ref={inputRef}
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter LaTeX formula"
        />
        <div className="math-editor-actions">
          <button className="math-save" onClick={handleSave}>Save</button>
          <button className="math-cancel" onClick={handleCancel}>Cancel</button>
        </div>
      </span>
    )
  }

  return (
    <span 
      className="math-inline"
      onClick={() => setIsEditing(true)}
      dangerouslySetInnerHTML={{ __html: rendered }}
    />
  )
}

// Block LaTeX Node Component
const BlockLaTeXComponent = ({ node, updateAttributes, deleteNode, editor }: any) => {
  const [isEditing, setIsEditing] = useState(false)
  const [latex, setLatex] = useState(node.attrs.latex || '')
  const [rendered, setRendered] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      const html = katex.renderToString(latex, { 
        throwOnError: false,
        displayMode: true
      })
      setRendered(html)
    } catch (error) {
      setRendered('Invalid LaTeX')
    }
  }, [latex])

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isEditing])

  const handleSave = () => {
    updateAttributes({ latex })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setLatex(node.attrs.latex || '')
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  if (isEditing) {
    return (
      <div className="math-editor">
        <input
          ref={inputRef}
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter LaTeX formula (block)"
        />
        <div className="math-editor-actions">
          <button className="math-save" onClick={handleSave}>Save</button>
          <button className="math-cancel" onClick={handleCancel}>Cancel</button>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="math-block"
      onClick={() => setIsEditing(true)}
      dangerouslySetInnerHTML={{ __html: rendered }}
    />
  )
}

// Inline LaTeX Extension
export const InlineLaTeX = Node.create({
  name: 'inlineLatex',
  group: 'inline',
  inline: true,
  atom: true,

  addAttributes() {
    return {
      latex: {
        default: '',
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-type="inline-latex"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes({ 'data-type': 'inline-latex' }, HTMLAttributes)]
  },

  addNodeView() {
    return ReactNodeViewRenderer(InlineLaTeXComponent)
  },

  addInputRules() {
    return [
      nodeInputRule({
        find: /\$([^$]+)\$/,
        type: this.type,
        getAttributes: (match) => ({
          latex: match[1],
        }),
      }),
    ]
  },
})

// Block LaTeX Extension
export const BlockLaTeX = Node.create({
  name: 'blockLatex',
  group: 'block',
  content: '',
  isolating: true,

  addAttributes() {
    return {
      latex: {
        default: '',
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="block-latex"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes({ 'data-type': 'block-latex' }, HTMLAttributes)]
  },

  addNodeView() {
    return ReactNodeViewRenderer(BlockLaTeXComponent)
  },

  addInputRules() {
    return [
      nodeInputRule({
        find: /\$\$([^$]+)\$\$/,
        type: this.type,
        getAttributes: (match) => ({
          latex: match[1],
        }),
      }),
    ]
  },
})
