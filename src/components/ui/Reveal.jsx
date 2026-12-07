import { motion, useReducedMotion } from 'framer-motion'

// Animation d'apparition douce au défilement (fondu + légère translation).
// Désactivée automatiquement si l'utilisateur préfère réduire les animations.
export default function Reveal({ children, className, delay = 0, y = 16 }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay }}
    >
      {children}
    </motion.div>
  )
}
