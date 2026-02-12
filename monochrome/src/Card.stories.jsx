import { Card, CardHeader, CardBody, CardFooter } from "./Card";
import Button from "./Button";

export default {
  title: "Components/Card",
  component: Card
};

export function Playground() {
  return (
    <div className="max-w-lg border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Card>
        <CardHeader
          title="Monochrome Review"
          subtitle="Shift the palette, keep the clarity."
          action={<Button size="sm">Action</Button>}
        />
        <CardBody>
          <p className="text-sm text-[var(--mono-700)]">
            The core surfaces stay minimal while the typography does the
            heavy lifting. Keep the framing tight and deliberate.
          </p>
        </CardBody>
        <CardFooter>
          <div className="flex items-center justify-between text-xs text-[var(--mono-500)]">
            <span>Updated 2 hours ago</span>
            <span>3 contributors</span>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
