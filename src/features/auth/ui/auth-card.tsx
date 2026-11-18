import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";

type Props = { title: string; description?: ReactNode; footer?: ReactNode; children: ReactNode };

export function AuthCard({ title, description, footer, children }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="font-semibold text-xl">{title}</h1>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
      {footer && <CardFooter className="justify-center text-muted-foreground">{footer}</CardFooter>}
    </Card>
  );
}
