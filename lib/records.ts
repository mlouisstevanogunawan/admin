import type { SupabaseClient } from "@supabase/supabase-js";
import { formatDateLabel, formatMoney, formatText } from "@/lib/format";
import type { DbRow, PackageDetails, Row } from "@/types/admin";

export function mapDbRow(item: DbRow, table: string): Row {
  const createdAt = formatText(item.created_at, "");
  const amount = Number(item.amount ?? item.price ?? 0);

  if (table === "bookings") {
    const code = formatText(item.booking_code ?? item.booking_number ?? item.id);
    const derivedGroup =
      item.group_code && String(item.group_code).trim()
        ? String(item.group_code).trim()
        : code.length > 2 && /\d{2}$/.test(code)
          ? code.slice(0, -2)
          : undefined;
    const paidRaw = item.paid_amount != null ? Number(item.paid_amount) : undefined;
    const remRaw =
      item.remaining_amount != null ? Number(item.remaining_amount) : undefined;

    return {
      id: formatText(item.id),
      name: formatText(item.pilgrim_name ?? item.customer_name ?? item.name),
      detail: formatText(item.package_name ?? item.package_title ?? item.package),
      status: formatText(item.status),
      value: formatMoney(amount),
      date: formatDateLabel(createdAt),
      category: formatText(item.payment_status ?? item.payment_state),
      code,
      travel: formatText(item.travel_name ?? item.travel ?? item.source),
      source: formatText(item.source, "Marketplace"),
      groupCode: derivedGroup,
      paidAmount: Number.isFinite(paidRaw) ? paidRaw : undefined,
      remainingAmount: Number.isFinite(remRaw) ? remRaw : undefined,
      amount,
      createdAt,
    };
  }

  if (table === "packages") {
    return {
      id: formatText(item.id),
      name: formatText(item.name),
      detail: formatText(item.travel_name || item.agency),
      status: formatText(item.status),
      value: formatMoney(amount),
      date: formatDateLabel(createdAt),
      category: formatText(item.category),
      code: formatText(item.id),
      travel: formatText(item.travel_name || item.agency),
      amount,
      createdAt,
      packageDetails: {
        duration: Number(item.duration ?? 0),
        departure: formatText(item.departure, ""),
        city: formatText(item.city, ""),
        airline: formatText(item.airline, ""),
        hotelMakkah: formatText(item.hotel_makkah, ""),
        hotelMadinah: formatText(item.hotel_madinah, ""),
        stars: Number(item.stars ?? 1),
        quota: Number(item.quota ?? 0),
        seats: Number(item.seats ?? 0),
        type: formatText(item.type, formatText(item.category, "Umrah")),
        image: formatText(item.image, ""),
        description: formatText(item.description, ""),
        cashback: Number(item.cashback ?? 0),
        commissionAmount: Number(item.commission_amount ?? 2000000),
        commissionDeductionTrigger:
          item.commission_deduction_trigger === "on_paid"
            ? "on_paid"
            : "on_departure",
        cashbackDeliveryMethod:
          item.cashback_delivery_method === "cash" ? "cash" : "bank_transfer",
        isSharedToMarketplace:
          typeof item.is_shared_to_marketplace === "boolean"
            ? item.is_shared_to_marketplace
            : true,
      },
    };
  }

  if (table === "travels") {
    return {
      id: formatText(item.id),
      name: formatText(item.name),
      detail: formatText(item.city),
      status: formatText(item.status),
      value: "—",
      date: formatDateLabel(createdAt),
      category: "—",
      code: formatText(item.id),
      travel: formatText(item.email),
      amount: 0,
      createdAt,
    };
  }

  if (table === "payments") {
    return {
      id: formatText(item.id),
      name: formatText(item.invoice_number),
      detail: formatText(item.description),
      status: formatText(item.status),
      value: formatMoney(amount),
      date: formatDateLabel(createdAt),
      category: formatText(item.status),
      code: formatText(item.invoice_number),
      travel: "—",
      amount,
      createdAt,
    };
  }

  if (table === "faqs") {
    return {
      id: formatText(item.id),
      name: formatText(item.question),
      detail: formatText(item.answer),
      status: item.is_published ? "Dipublikasikan" : "Draft",
      value: formatText(item.category),
      date: formatDateLabel(createdAt),
      category: formatText(item.category),
      code: formatText(item.id),
      travel: "—",
      amount: 0,
      createdAt,
    };
  }

  return {
    id: formatText(item.id),
    name: formatText(item.name),
    detail: formatText(item.detail),
    status: formatText(item.status),
    value: amount ? formatMoney(amount) : formatText(item.value),
    date: formatDateLabel(createdAt),
    category: formatText(item.category),
    code: formatText(item.code, formatText(item.id)),
    travel: formatText(item.travel),
    amount,
    createdAt,
  };
}

export type WriteRecordInput = {
  client: SupabaseClient;
  table: string;
  section: string;
  rowId: string | null;
  name: string;
  detail: string;
  amount: number;
  status: string;
  packageDetails?: PackageDetails;
};

export async function writeRecord({
  client,
  table,
  section,
  rowId,
  name,
  detail,
  amount,
  status,
  packageDetails,
}: WriteRecordInput) {
  const isEdit = rowId !== null;
  const id = rowId ?? "";

  if (table === "bookings") {
    const payload = { pilgrim_name: name, package_name: detail, amount, status };
    return isEdit
      ? client.from("bookings").update(payload).eq("id", id)
      : client.from("bookings").insert({
          id: crypto.randomUUID(),
          ...payload,
          booking_code: `MP-${crypto.randomUUID().slice(0, 12).toUpperCase()}`,
          payment_status: "Belum Bayar",
          source: "Dashboard",
        });
  }

  if (table === "packages") {
    if (!packageDetails) {
      throw new Error("Lengkapi detail paket terlebih dahulu.");
    }
    const payload = {
      name,
      travel_name: detail,
      agency: detail,
      price: amount,
      cashback: Number(packageDetails.cashback ?? 0),
      status,
      category: packageDetails.type,
      duration: packageDetails.duration,
      departure: packageDetails.departure,
      city: packageDetails.city,
      airline: packageDetails.airline,
      hotel_makkah: packageDetails.hotelMakkah,
      hotel_madinah: packageDetails.hotelMadinah,
      stars: packageDetails.stars,
      quota: packageDetails.quota,
      seats: packageDetails.seats,
      type: packageDetails.type,
      image: packageDetails.image,
      description: packageDetails.description,
    };
    return isEdit
      ? client.from("packages").update(payload).eq("id", id)
      : client.from("packages").insert(payload);
  }

  if (table === "travels") {
    const payload = { name, city: detail, status };
    return isEdit
      ? client.from("travels").update(payload).eq("id", id)
      : client.from("travels").insert(payload);
  }

  if (table === "payments") {
    const payload = { invoice_number: name, description: detail, amount, status };
    return isEdit
      ? client.from("payments").update(payload).eq("id", id)
      : client.from("payments").insert(payload);
  }

  if (table === "faqs") {
    const payload = {
      question: name,
      answer: detail,
      category: "Umum",
      is_published: status === "Dipublikasikan",
    };
    return isEdit
      ? client.from("faqs").update(payload).eq("id", id)
      : client.from("faqs").insert(payload);
  }

  const payload = {
    module: section,
    name,
    detail,
    amount,
    status,
    category: "Umum",
    travel: "",
  };
  return isEdit
    ? client.from("admin_records").update(payload).eq("id", id)
    : client.from("admin_records").insert(payload);
}

export async function deleteRecord(
  client: SupabaseClient,
  table: string,
  id: string,
) {
  return client.from(table).delete().eq("id", id);
}

export async function updateRecordStatus(
  client: SupabaseClient,
  table: string,
  id: string,
  status: string,
) {
  if (table === "faqs") {
    return client
      .from("faqs")
      .update({ is_published: status === "Dipublikasikan" })
      .eq("id", id);
  }
  return client.from(table).update({ status }).eq("id", id);
}

export const ALLOWED_PACKAGE_TYPES = [
  "reguler",
  "vip",
  "plus",
  "rombongan",
] as const;

export function isDisallowedCategory(value: string): boolean {
  return /\bhaji\b|\bhajj\b|furoda|tour halal|wisata umum/i.test(value);
}

export function validatePackageDetails(
  details: PackageDetails,
  price = 0,
): string | null {
  if (!Number.isInteger(details.duration) || details.duration < 1 || details.duration > 30) {
    return "Durasi paket harus bilangan bulat antara 1 sampai 30 hari.";
  }
  if (
    !Number.isInteger(details.stars) ||
    details.stars < 1 ||
    details.stars > 5
  ) {
    return "Bintang hotel harus antara 1 sampai 5.";
  }
  if (!Number.isInteger(details.quota) || details.quota < 1) {
    return "Kuota paket minimal 1 jamaah.";
  }
  if (
    !Number.isInteger(details.seats) ||
    details.seats < 0 ||
    details.seats > details.quota
  ) {
    return "Kursi tersedia tidak valid atau melebihi kuota.";
  }
  const commission = Number(details.commissionAmount ?? 0);
  const cashback = Number(details.cashback ?? 0);
  if (!Number.isFinite(commission) || commission < 0) {
    return "Komisi platform tidak boleh negatif.";
  }
  if (price > 0 && commission > price) {
    return "Komisi platform tidak boleh melebihi harga paket.";
  }
  if (!Number.isFinite(cashback) || cashback < 0) {
    return "Alokasi cashback tidak boleh negatif.";
  }
  if (cashback > commission) {
    return "Alokasi cashback tidak boleh melebihi komisi platform.";
  }
  if (isDisallowedCategory(details.type)) {
    return "Sesuai PRD, platform UmrohQ tidak mendukung paket Haji atau kategori non-Umrah.";
  }
  if (
    !details.departure ||
    !details.city ||
    !details.airline ||
    !details.hotelMakkah ||
    !details.hotelMadinah ||
    !details.type ||
    !details.description
  ) {
    return "Lengkapi semua field detail paket yang wajib diisi.";
  }
  if (details.description.trim().length < 30) {
    return "Deskripsi paket minimal 30 karakter sesuai ketentuan PRD.";
  }
  return null;
}
