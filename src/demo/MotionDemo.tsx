// Dev-only playground for src/components/motion. Open /PersonalPortfolio/demo.html on the dev server.
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AvatarFan } from '../components/motion/AvatarFan';
import { CheckmarkDraw } from '../components/motion/CheckmarkDraw';
import { CollapseRow } from '../components/motion/CollapseRow';
import { DecodeText } from '../components/motion/DecodeText';
import { DepthCarousel } from '../components/motion/DepthCarousel';
import { Odometer } from '../components/motion/Odometer';
import { SortableList } from '../components/motion/SortableList';
import { SwipeRow } from '../components/motion/SwipeRow';
import { useToast } from '../components/motion/toast';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { ALERTS, CELLS, CREW, HANDOVER_TASKS, TOAST_SAMPLES, WORK_ORDERS, type Cell } from './demoData';

/* ------------------------------------------------------------------ shared */

function Demo({ n, title, hint, children }: { n: number; title: string; hint: string; children: ReactNode }) {
  const id = `demo-${n}`;
  return (
    <section aria-labelledby={id} className="border-t border-ink/20 py-10">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={id} className="text-xl font-semibold">
          <span className="mr-2 font-mono text-sm text-accent-ink">{String(n).padStart(2, '0')}</span>
          {title}
        </h2>
        <p className="text-sm text-ink-soft">{hint}</p>
      </div>
      {children}
    </section>
  );
}

/** List state with animated removal and an Undo toast that puts the row back where it was. */
function useUndoableList<T extends { id: string }>(initial: T[]) {
  const [items, setItems] = useState(initial);
  const [exitingIds, setExitingIds] = useState<string[]>([]);
  const [restoredId, setRestoredId] = useState<string | null>(null);
  const messages = useRef(new Map<string, string>());
  const { toast } = useToast();

  const remove = (id: string, message: string) => {
    messages.current.set(id, message);
    setExitingIds((ids) => [...ids, id]);
  };

  const onExited = (id: string) => {
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return;
    const item = items[index];
    setItems((list) => list.filter((x) => x.id !== id));
    setExitingIds((ids) => ids.filter((x) => x !== id));
    toast({
      title: messages.current.get(id) ?? 'Removed',
      action: {
        label: 'Undo',
        onClick: () => {
          setRestoredId(id);
          setItems((list) => {
            if (list.some((x) => x.id === id)) return list;
            const next = [...list];
            next.splice(Math.min(index, next.length), 0, item);
            return next;
          });
        },
      },
    });
  };

  return { items, setItems, isExiting: (id: string) => exitingIds.includes(id), restoredId, remove, onExited };
}

/* ----------------------------------------------------------------- sections */

function OdometerDemo() {
  const [parts, setParts] = useState(2184);
  const [scrap, setScrap] = useState(-1204.5);
  const [yieldPct, setYieldPct] = useState(97.4);
  const stats = [
    { label: 'Parts inspected this shift', node: <Odometer value={parts} /> },
    { label: 'Scrap cost vs. budget', node: <Odometer value={scrap} format={{ style: 'currency', currency: 'CAD' }} /> },
    { label: 'First-pass yield', node: <Odometer value={yieldPct / 100} format={{ style: 'percent', minimumFractionDigits: 1 }} /> },
  ];
  return (
    <div>
      <dl className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="border border-ink/20 bg-paper-raised p-4">
            <dt className="label">{s.label}</dt>
            <dd className="mt-2 text-4xl font-semibold tracking-tight">{s.node}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-ghost" onClick={() => setParts((p) => p + 1)}>
          +1 part
        </button>
        <button type="button" className="btn-ghost" onClick={() => setParts((p) => p + 250)}>
          +250 parts
        </button>
        <button type="button" className="btn-ghost" onClick={() => setScrap((s) => Math.round((s - 37.8) * 100) / 100)}>
          Log scrap ($37.80)
        </button>
        <button type="button" className="btn-ghost" onClick={() => setScrap((s) => Math.round((s + 1500) * 100) / 100)}>
          Budget top-up ($1,500)
        </button>
        <button type="button" className="btn-ghost" onClick={() => setYieldPct(Math.round((90 + Math.random() * 9.9) * 10) / 10)}>
          New yield reading
        </button>
      </div>
    </div>
  );
}

function DecodeDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <DecodeText key={run} as="h3" text="Cell 3 is back online" className="text-4xl font-semibold tracking-tight md:text-5xl" />
        <p className="mt-2 text-ink-soft">Safety reset confirmed by Priya Natarajan at 06:41.</p>
      </div>
      <button type="button" className="btn-ghost" onClick={() => setRun((r) => r + 1)}>
        Replay
      </button>
    </div>
  );
}

function SortDemo() {
  const [tasks, setTasks] = useState(HANDOVER_TASKS);
  return (
    <div className="max-w-xl">
      <SortableList
        label="Shift handover checklist"
        items={tasks}
        getKey={(t) => t.id}
        getLabel={(t) => t.title}
        onReorder={setTasks}
        renderItem={(t) => (
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-medium">{t.title}</span>
            <span className="shrink-0 font-mono text-xs text-ink-soft">
              {t.owner} · {t.due}
            </span>
          </div>
        )}
      />
    </div>
  );
}

function ToastDemo() {
  const { toast } = useToast();
  const next = useRef(0);
  const push = () => {
    toast(TOAST_SAMPLES[next.current % TOAST_SAMPLES.length]);
    next.current += 1;
  };
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn-primary" onClick={push}>
        Send notification
      </button>
      <button
        type="button"
        className="btn-ghost"
        onClick={() => {
          push();
          window.setTimeout(push, 180);
          window.setTimeout(push, 360);
        }}
      >
        Send three
      </button>
    </div>
  );
}

function SwipeDemo() {
  const list = useUndoableList(ALERTS);
  return (
    <ul className="max-w-xl border-t border-ink/20">
      {list.items.map((alert) => (
        <CollapseRow
          key={alert.id}
          isExiting={list.isExiting(alert.id)}
          shouldAppear={alert.id === list.restoredId}
          onExited={() => list.onExited(alert.id)}
        >
          <div className="border-b border-ink/20">
            <SwipeRow
              label={`${alert.station}: ${alert.message}`}
              actions={[
                { label: 'Archive', tone: 'neutral', onAction: () => list.remove(alert.id, `Archived: ${alert.station} alert`) },
                { label: 'Delete', tone: 'danger', onAction: () => list.remove(alert.id, `Deleted: ${alert.station} alert`) },
              ]}
            >
              <div className="px-4 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-semibold">{alert.station}</span>
                  <span className="font-mono text-xs text-ink-soft">{alert.time}</span>
                </div>
                <p className="mt-0.5 text-sm text-ink-soft">{alert.message}</p>
              </div>
            </SwipeRow>
          </div>
        </CollapseRow>
      ))}
      {list.items.length === 0 && (
        <li className="py-6 text-sm text-ink-soft">
          No open alerts.{' '}
          <button type="button" className="link" onClick={() => list.setItems(ALERTS)}>
            Reload sample alerts
          </button>
        </li>
      )}
    </ul>
  );
}

function CheckmarkDemo() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success'>('idle');
  const [ticket, setTicket] = useState(2041);
  const [issue, setIssue] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!issue.trim()) return;
    setStatus('sending');
    window.setTimeout(() => setStatus('success'), 700);
  };

  if (status === 'success') {
    return (
      <div className="flex max-w-xl items-center gap-4 border border-ink/20 bg-paper-raised p-5" role="status">
        <CheckmarkDraw play label="Ticket created" />
        <div>
          <p className="font-semibold">Ticket MT-{ticket} created</p>
          <p className="text-sm text-ink-soft">Maintenance will pick it up on their next round.</p>
          <button
            type="button"
            className="link mt-2 text-sm"
            onClick={() => {
              setIssue('');
              setTicket((t) => t + 1);
              setStatus('idle');
            }}
          >
            File another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid max-w-xl gap-3 border border-ink/20 bg-paper-raised p-5">
      <label className="grid gap-1 text-sm">
        <span className="font-medium">Station</span>
        <select className="border border-ink/30 bg-paper px-3 py-2">
          <option>Station A</option>
          <option>Station B</option>
          <option>Epson C8 cell</option>
          <option>Safety cabinet</option>
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        <span className="font-medium">What needs fixing?</span>
        <textarea
          required
          rows={3}
          value={issue}
          onChange={(e) => setIssue(e.target.value)}
          placeholder="e.g. Vacuum cup on the end effector is torn"
          className="border border-ink/30 bg-paper px-3 py-2"
        />
      </label>
      <button type="submit" className="btn-primary justify-self-start" disabled={status === 'sending'}>
        {status === 'sending' ? 'Submitting…' : 'Request maintenance'}
      </button>
    </form>
  );
}

const STATUS_TONE: Record<Cell['status'], string> = {
  Running: 'text-[#2F6F5E]',
  Paused: 'text-accent-ink',
  Maintenance: 'text-[#B42318]',
};

function CellCard({ cell }: { cell: Cell }) {
  return (
    <article className="overflow-hidden border border-ink bg-paper-raised shadow-[0_18px_40px_-20px_rgb(0_0_0/0.45)]">
      <div className="h-24" style={{ background: `linear-gradient(135deg, ${cell.hue}, ${cell.hue}99)` }} />
      <div className="p-4">
        <p className={`text-xs font-semibold ${STATUS_TONE[cell.status]}`}>● {cell.status}</p>
        <h3 className="mt-1 text-lg font-semibold">{cell.name}</h3>
        <p className="text-sm text-ink-soft">{cell.robot}</p>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div>
            <dt className="label">Cycle</dt>
            <dd className="font-mono">{cell.cycle}</dd>
          </div>
          <div>
            <dt className="label">Uptime</dt>
            <dd className="font-mono">{cell.uptime}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

function DeleteDemo() {
  const list = useUndoableList(WORK_ORDERS);
  return (
    <ul className="max-w-xl border-t border-ink/20">
      {list.items.map((wo) => (
        <CollapseRow
          key={wo.id}
          isExiting={list.isExiting(wo.id)}
          shouldAppear={wo.id === list.restoredId}
          onExited={() => list.onExited(wo.id)}
        >
          <div className="flex items-center gap-3 border-b border-ink/20 py-3">
            <span className="font-mono text-xs text-ink-soft">{wo.code}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{wo.title}</p>
              <p className="text-xs text-ink-soft">{wo.station}</p>
            </div>
            <button
              type="button"
              aria-label={`Delete ${wo.code}: ${wo.title}`}
              disabled={list.isExiting(wo.id)}
              onClick={() => list.remove(wo.id, `Deleted ${wo.code}`)}
              className="border border-ink/30 px-3 py-1.5 text-xs font-medium hover:border-[#B42318] hover:bg-[#B42318] hover:text-white"
            >
              Delete
            </button>
          </div>
        </CollapseRow>
      ))}
      {list.items.length === 0 && (
        <li className="py-6 text-sm text-ink-soft">
          All work orders cleared.{' '}
          <button type="button" className="link" onClick={() => list.setItems(WORK_ORDERS)}>
            Reload sample orders
          </button>
        </li>
      )}
    </ul>
  );
}

/* --------------------------------------------------------------------- page */

export default function MotionDemo() {
  return (
    <div className="sheet pb-24">
      <header className="flex items-center justify-between gap-4 py-6">
        <div>
          <p className="label">Dev demo · not part of the site build</p>
          <h1 className="text-3xl font-semibold tracking-tight">Motion kit</h1>
        </div>
        <ThemeToggle />
      </header>
      <p className="max-w-2xl text-ink-soft">
        Ten transitions from <code className="font-mono text-sm">src/components/motion</code>, shown on a production-cell shift console.
        Turn on reduced motion in your OS to see every one fall back to an instant change or a simple fade.
      </p>

      <Demo n={1} title="Dark mode wipe" hint="Click the toggle in the header, or this one.">
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <span className="text-sm text-ink-soft">The new theme spreads out from whichever toggle you press.</span>
        </div>
      </Demo>

      <Demo n={2} title="Number odometer" hint="Only the digits that change roll.">
        <OdometerDemo />
      </Demo>

      <Demo n={3} title="Text decode" hint="Runs once on scroll into view. Replay remounts it.">
        <DecodeDemo />
      </Demo>

      <Demo n={4} title="Drag lift" hint="Drag a grip, or focus one and press Space, then ↑/↓.">
        <SortDemo />
      </Demo>

      <Demo n={5} title="Avatar fan-out" hint="Hover or Tab in. On touch: tap to fan, tap again to restack.">
        <div className="pt-8">
          <AvatarFan label="On shift" people={CREW} />
        </div>
      </Demo>

      <Demo n={6} title="Toast stack" hint="Send a few, then hover the pile (bottom right) to expand and pause.">
        <ToastDemo />
      </Demo>

      <Demo n={7} title="Swipe actions" hint="Swipe a row left. Past halfway archives it. Keyboard: Tab to the actions.">
        <SwipeDemo />
      </Demo>

      <Demo n={8} title="Checkmark draw" hint="Submit the form.">
        <CheckmarkDemo />
      </Demo>

      <Demo n={9} title="Carousel depth" hint="Arrows, dots, ←/→ when focused, or drag.">
        <DepthCarousel label="Robot cells" items={CELLS} getKey={(c) => c.id} getTitle={(c) => c.name} renderItem={(c) => <CellCard cell={c} />} className="h-[22rem]" />
      </Demo>

      <Demo n={10} title="Delete collapse" hint="Delete a work order, then Undo from the toast.">
        <DeleteDemo />
      </Demo>
    </div>
  );
}
