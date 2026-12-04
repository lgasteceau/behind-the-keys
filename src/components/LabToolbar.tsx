import { Music2, Piano, ScanLine } from "lucide-react";

const VIEWS = [
  { id: "keyboard", label: "Clavier & Arcs", Icon: Piano },
  { id: "score", label: "Partition ↔ Rayons X", Icon: Music2 },
] as const;

export type LabView = (typeof VIEWS)[number]["id"];

export function LabToolbar({ view, setView, xRay, canXRay, toggleXRay }: {
  view: LabView;
  setView: (view: LabView) => void;
  xRay: boolean;
  canXRay: boolean;
  toggleXRay: () => void;
}) {
  return (
    <div className="lab-toolbar">
      <div className="control-group" role="group" aria-label="Vue du laboratoire">
        {VIEWS.map(({ id, label, Icon }) => (
          <button key={id} type="button" className="segment" aria-pressed={view === id} onClick={() => setView(id)}>
            <Icon aria-hidden size={16} strokeWidth={1.65} /> {label}
          </button>
        ))}
      </div>
      {view === "score" && (
        <button type="button" className="segment xray-switch" aria-pressed={xRay} disabled={!canXRay} onClick={toggleXRay}>
          <ScanLine aria-hidden size={15} /> Rayons X
        </button>
      )}
    </div>
  );
}
