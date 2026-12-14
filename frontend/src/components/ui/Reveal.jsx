import useInView from '../../hooks/useInView.js'

const VARIANTS = { up: 'reveal', left: 'reveal-left', right: 'reveal-right', scale: 'reveal-scale', pop: 'reveal-pop', }

export default function Reveal({ as: Tag = 'div', variant = 'up', delay = 0, threshold, className = '', style, children, ...props }) {
  const [ref, inView] = useInView({ threshold })
  return (
    <Tag
      ref={ref}
      data-inview={inView}
      className={`${VARIANTS[variant]} ${className}`}
      style={{ '--i': delay, ...style }}
      {...props}
    >
      {children}
    </Tag>
  )
}
