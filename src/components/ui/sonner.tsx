import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      dir="ltr"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast rounded-md border group-[.toaster]:bg-surface-elevated group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-md group-[.toaster]:font-sans",
          title: "font-semibold text-sm",
          description: "text-xs group-[.toast]:text-muted-foreground",
          actionButton:
            "rounded-sm font-semibold group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "rounded-sm font-medium group-[.toast]:bg-secondary group-[.toast]:text-secondary-foreground",
          success:
            "group-[.toaster]:border-success-border group-[.toaster]:bg-success-surface group-[.toaster]:text-success-foreground",
          info: "group-[.toaster]:border-info-border group-[.toaster]:bg-info-surface group-[.toaster]:text-info-foreground",
          warning:
            "group-[.toaster]:border-warning-border group-[.toaster]:bg-warning-surface group-[.toaster]:text-warning-foreground",
          error:
            "group-[.toaster]:border-danger-border group-[.toaster]:bg-danger-surface group-[.toaster]:text-danger-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
