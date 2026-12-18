"use client";

import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { useSignOut } from "@/hooks/use-sign-out";
import { Button } from "./ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "./ui/item";

type Named = { id: string; name: string };
type DeleteBody = { code?: string; businesses?: Named[]; partners?: Named[] };

/** Download of the signed-in person's account data, and deletion of that login. */
export function AccountPrivacy({ email }: { email: string | null | undefined }) {
  const { t } = useTranslation("settings");
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [soleOwned, setSoleOwned] = useState<Named[] | null>(null);
  const [blocked, setBlocked] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function close(next: boolean) {
    setOpen(next);
    if (!next) { setConfirmEmail(""); setSubmitted(false); setSoleOwned(null); setBlocked(null); setError(null); }
  }

  async function download() {
    setExporting(true);
    try {
      const response = await fetch("/api/account/export", { credentials: "include" });
      if (!response.ok) throw new Error("export failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "personal-data.json";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error(t("account.privacy.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function remove(deleteOwnedBusinesses: boolean) {
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/account", {
        method: "DELETE",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirmEmail: confirmEmail.trim(), deleteOwnedBusinesses }),
      });
      const payload = await response.json().catch(() => null) as DeleteBody | null;
      if (response.ok) {
        close(false);
        await signOut();
        return;
      }
      if (payload?.code === "sole_business_owner") {
        setSoleOwned(payload.businesses ?? []);
        return;
      }
      if (payload?.code === "sole_partner_owner" || payload?.code === "partner_business") {
        const names = [...(payload.partners ?? []), ...(payload.businesses ?? [])].map((item) => item.name);
        setBlocked(names.join(", "));
        return;
      }
      setError(payload?.code === "confirmation_mismatch" ? t("account.privacy.confirmLabel", { email: email ?? "" }) : t("account.privacy.deleteFailed"));
    } catch {
      setError(t("account.privacy.deleteFailed"));
    } finally {
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!email || confirmEmail.trim().toLowerCase() !== email.toLowerCase()) return;
    void remove(false);
  }

  const mismatch = submitted && (!email || confirmEmail.trim().toLowerCase() !== email.toLowerCase());
  const names = soleOwned?.map((business) => business.name).join(", ") ?? "";

  return (
    <ItemGroup className="grid md:grid-cols-2" spacing="section">
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>{t("account.privacy.title")}</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button loading={exporting} loadingLabel={t("common:pending.saving")} onClick={() => void download()} size="sm" type="button" variant="outline">{t("account.privacy.export")}</Button>
        </ItemActions>
      </Item>
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>{t("account.privacy.delete")}</ItemTitle>
          <ItemDescription>{t("account.privacy.deleteDescription")}</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Dialog onOpenChange={close} open={open}>
            <DialogTrigger render={<Button size="sm" variant="outline" />}>{t("account.privacy.delete")}</DialogTrigger>
            <DialogContent size="sm">
              <DialogHeader><DialogTitle>{t("account.privacy.delete")}</DialogTitle></DialogHeader>
              {blocked ? <p className="type-body">{t("account.privacy.blocked", { names: blocked })}</p> : null}
              {soleOwned ? (
                <div className="flex flex-col gap-6">
                  <p className="type-body">{t("account.privacy.soleOwner", { businesses: names })}</p>
                  <DialogFooter>
                    <DialogClose render={<Button disabled={pending} type="button" variant="outline" />}>{t("account.actions.cancel")}</DialogClose>
                    <Button loading={pending} loadingLabel={t("common:pending.saving")} onClick={() => void remove(true)} type="button" variant="destructive">{t("account.privacy.confirmBusinesses")}</Button>
                  </DialogFooter>
                </div>
              ) : (
                <form className="flex flex-col gap-6" noValidate onSubmit={submit}>
                  <FieldGroup>
                    <Field data-invalid={mismatch ? true : undefined}>
                      <FieldLabel htmlFor="account-delete-email">{t("account.privacy.confirmLabel", { email: email ?? "" })}</FieldLabel>
                      <Input aria-invalid={mismatch ? true : undefined} autoComplete="off" id="account-delete-email" onChange={(event) => { setConfirmEmail(event.target.value); setError(null); }} value={confirmEmail} />
                      {mismatch ? <FieldError>{t("account.privacy.confirmLabel", { email: email ?? "" })}</FieldError> : null}
                    </Field>
                  </FieldGroup>
                  {error ? <FieldError>{error}</FieldError> : null}
                  <DialogFooter>
                    <DialogClose render={<Button disabled={pending} type="button" variant="outline" />}>{t("account.actions.cancel")}</DialogClose>
                    <Button disabled={Boolean(blocked)} loading={pending} loadingLabel={t("common:pending.saving")} type="submit" variant="destructive">{t("account.privacy.confirm")}</Button>
                  </DialogFooter>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </ItemActions>
      </Item>
    </ItemGroup>
  );
}
