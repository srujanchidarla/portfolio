import type { ComponentType } from "react";
import { Egg, Bird, Fish, Milk, Flame, Recycle, PawPrint, Sprout, Leaf, Carrot, Droplets, ArrowRight, Box } from "lucide-react";

type Icon = ComponentType<{ size?: number; "aria-hidden"?: boolean }>;

type Flow = {
  pin: number;
  from: { icon: Icon; label: string };
  via?: { icon: Icon; label: string };
  to: { icon: Icon; label: string };
  what: string;
  telugu?: string;
  translation?: string;
};

/** The 4-in-1 loop: one's waste is another's food. Pins match the 3D model. */
const FLOWS: Flow[] = [
  {
    pin: 13,
    from: { icon: Egg, label: "Chickens" },
    to: { icon: Fish, label: "Fish" },
    what: "The shed sits over the pond on stilts. Droppings fall through the slats as free fish food.",
    telugu: "Kolla retta neellalo paduthundi. Adhe chepalaki FREE FOOD",
    translation: "Chicken droppings fall into the water. That's free food for the fish",
  },
  {
    pin: 14,
    from: { icon: Bird, label: "Ducks" },
    to: { icon: Droplets, label: "Pond" },
    what: "Paddling stirs oxygen into the water, and they eat the insects.",
    telugu: "Avi eedhuthu neellani kadhilisthaayi, purugulni tinesthaayi",
    translation: "As they swim they stir the water and eat the insects",
  },
  {
    pin: 12,
    from: { icon: Milk, label: "Cows" },
    to: { icon: Flame, label: "Kitchen" },
    what: "Dung runs the biogas plant, and a pipe carries the gas straight to the stove.",
    telugu: "3-4 aavula pedatho vanta GAS FREE",
    translation: "With dung from 3–4 cows, cooking gas is free",
  },
  {
    pin: 20,
    from: { icon: Recycle, label: "Slurry + droppings" },
    via: { icon: Sprout, label: "Napier grass" },
    to: { icon: PawPrint, label: "Cows & goats" },
    what: "Biogas slurry and goat droppings fertilise the fodder plot. It's cut as green fodder about every 45 days, so the animals eat all year.",
    telugu: "45 rojulakosaari",
    translation: "once every 45 days",
  },
  {
    pin: 21,
    from: { icon: Leaf, label: "Azolla" },
    to: { icon: Egg, label: "Hens, ducks, cows" },
    what: "This floating fern doubles in about 3 days and is protein-rich feed.",
    telugu: "3 rojullo DOUBLE avuthundi",
    translation: "it doubles in 3 days",
  },
  {
    pin: 22,
    from: { icon: Carrot, label: "Bank vegetables" },
    to: { icon: Egg, label: "Chickens" },
    what: "The beds are watered from the pond, and the leftover leaves go to the chickens.",
  },
];

const INCOMES: { icon: Icon; title: string; when: string }[] = [
  { icon: Egg, title: "Eggs", when: "every day" },
  { icon: Milk, title: "Milk", when: "every day" },
  { icon: PawPrint, title: "Goats", when: "festival season" },
  { icon: Fish, title: "Fish", when: "every season" },
];

export default function FarmCycle({ onPin }: { onPin: (pin: number) => void }) {
  return (
    <section className="bl-cycle" aria-labelledby="bl-cycle-heading">
      <div className="bl-cycle-head">
        <p className="bl-eyebrow">The idea I&apos;m borrowing</p>
        <h3 id="bl-cycle-heading">1 acre, a 4-in-1 farm</h3>
        <p className="bl-cycle-quote">
          &ldquo;Meeru 1 acre lo 4-in-1 farm pettaru… Ippudu meeru 4 business laki owner!&rdquo;
          <span>You set up a 4-in-1 farm on 1 acre… now you own 4 businesses!</span>
        </p>
      </div>

      <div className="bl-cycle-badge">
        <Recycle size={22} aria-hidden />
        <div>
          <strong>Zero waste</strong>
          <span>
            &ldquo;Okadaani WASTE inkodaaniki FOOD&rdquo; <small>(one&apos;s waste is another&apos;s food)</small>
          </span>
        </div>
      </div>

      <ol className="bl-cycle-flows">
        {FLOWS.map((f) => (
          <li key={f.from.label}>
            <div className="bl-cycle-chain">
              <span className="bl-cycle-node">
                <f.from.icon size={18} aria-hidden />
                {f.from.label}
              </span>
              <ArrowRight size={16} aria-hidden className="bl-cycle-arrow" />
              {f.via && (
                <>
                  <span className="bl-cycle-node">
                    <f.via.icon size={18} aria-hidden />
                    {f.via.label}
                  </span>
                  <ArrowRight size={16} aria-hidden className="bl-cycle-arrow" />
                </>
              )}
              <span className="bl-cycle-node bl-cycle-node--to">
                <f.to.icon size={18} aria-hidden />
                {f.to.label}
              </span>
            </div>
            <p>{f.what}</p>
            {f.telugu && (
              <em className="bl-telugu-line">
                &ldquo;{f.telugu}&rdquo; <small>({f.translation})</small>
              </em>
            )}
            <button type="button" className="bl-cycle-see" onClick={() => onPin(f.pin)}>
              <Box size={13} aria-hidden />
              See it in 3D · pin {f.pin}
            </button>
          </li>
        ))}
      </ol>

      <div className="bl-cycle-incomes">
        <p>
          <strong>1 farm, 4 businesses, many incomes.</strong> The feed bill (daana kharchu) drops sharply, and the gas, fodder
          and vegetables come from the farm itself.
        </p>
        <ul>
          {INCOMES.map((inc) => (
            <li key={inc.title}>
              <inc.icon size={20} aria-hidden />
              <strong>{inc.title}</strong>
              <span>{inc.when}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
