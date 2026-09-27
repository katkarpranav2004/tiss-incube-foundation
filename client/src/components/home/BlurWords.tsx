import { motion } from 'framer-motion';

// Word-by-word blur-in reveal for section headings.
const BlurWords = ({ text }: { text: string }) => (
  <>
    {text.split(' ').map((word, i) => (
      <motion.span
        key={`${word}-${i}`}
        className="inline-block"
        initial={{ opacity: 0, filter: 'blur(12px)', y: 8 }}
        whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, delay: 0.1 + i * 0.12, ease: 'easeOut' }}
      >
        {word}
        {' '}
      </motion.span>
    ))}
  </>
);

export default BlurWords;
