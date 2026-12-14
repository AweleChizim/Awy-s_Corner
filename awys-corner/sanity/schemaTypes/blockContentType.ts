
import {defineType, defineArrayMember} from 'sanity'
import {ImageIcon} from '@sanity/icons'

export const blockContentType = defineType({
  title: 'Block Content',
  name: 'blockContent',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Normal', value: 'normal'},
        {title: 'Align left', value: 'left'},
        {title: 'Align centre', value: 'center'},
        {title: 'Align right', value: 'right'},
        {title: 'H1', value: 'h1'},
        {title: 'H2', value: 'h2'},
        {title: 'H3', value: 'h3'},
        {title: 'H4', value: 'h4'},
        {title: 'Quote', value: 'blockquote'},
      ],
      lists: [
        {title: 'Bullet', value: 'bullet'},
      ],
      marks: {
        decorators: [
          {title: 'Strong', value: 'strong'},
          {title: 'Emphasis', value: 'em'},
        ],
        annotations: [
          {
            title: 'URL',
            name: 'link',
            type: 'object',
            fields: [
              {
                title: 'URL',
                name: 'href',
                type: 'url',
              },
            ],
          },
          {
            title: 'Text formatting',
            name: 'textStyle',
            type: 'object',
            fields: [
              {
                name: 'fontFamily',
                title: 'Font',
                type: 'string',
                options: {
                  list: [
                    {title: 'Awy display serif', value: 'serif'},
                    {title: 'Clean sans-serif', value: 'sans'},
                  ],
                },
              },
              {
                name: 'fontSize',
                title: 'Text size',
                type: 'string',
                options: {
                  list: [
                    {title: 'Small', value: '0.95rem'},
                    {title: 'Regular', value: '1.15rem'},
                    {title: 'Large', value: '1.4rem'},
                    {title: 'Extra large', value: '1.7rem'},
                  ],
                },
              },
            ],
          },
        ],
      },
    }),

    defineArrayMember({
      type: 'image',
      icon: ImageIcon,
      options: {hotspot: true},
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative Text',
        },
        {
          name: 'caption',
          type: 'string',
          title: 'Image caption',
        },
      ],
    }),
  ],
})
