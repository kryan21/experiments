import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'
import { MEMBERS, type Member } from './data'

function MemberCard({ member, index }: { member: Member; index: number }) {
  return (
    <motion.figure
      className="member w-[150px] text-center sm:w-[200px] lg:w-[220px]"
      style={{ '--accent': member.accent } as CSSProperties}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="member-photo">
        <div className="member-circle" />
        <div className="member-img-wrap">
          <img className="member-img" src={member.img} alt={member.name} draggable={false} />
        </div>
      </div>
      <figcaption className="mt-5">
        <span className="block text-[17px] font-bold leading-tight text-neutral-900 sm:text-lg">
          {member.name}
        </span>
        <span className="mt-1 block text-[13px] text-neutral-500">{member.role}</span>
      </figcaption>
    </motion.figure>
  )
}

export default function App() {
  return (
    <main className="flex min-h-screen flex-col bg-white text-neutral-900">
      <section className="flex flex-1 flex-col items-center justify-center px-5 py-20">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.45em] text-neutral-400">
            Our Team
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Meet the people behind the work
          </h1>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-neutral-500">
            Hover a face — each one pops out of their circle in their own colour.
          </p>
        </motion.div>

        <div className="mt-16 flex max-w-6xl flex-wrap items-start justify-center gap-x-6 gap-y-14 sm:gap-x-12">
          {MEMBERS.map((m, i) => (
            <MemberCard key={m.name} member={m} index={i} />
          ))}
        </div>
      </section>

      <footer className="pb-8 text-center">
        <p className="text-[10px] uppercase tracking-[0.35em] text-neutral-300">
          Experiment 007 — KRYAN
        </p>
      </footer>
    </main>
  )
}
