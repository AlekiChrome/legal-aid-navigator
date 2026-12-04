import type { IssueArea } from "../directory/types";
import type { Lang } from "./messages";

/**
 * "What to have ready when you call": general information from official
 * sources, never advice about a person's case. Same review rules as every
 * other resident-facing message (docs/CONTENT_REVIEW.md).
 */
type Prep = { items: Record<Lang, string[]>; sources: { label: string; url: string }[] };

export const PREPARE: Record<IssueArea, Prep> = {
  housing: {
    items: {
      en: [
        "Any court papers you got, or the postcard from the court",
        "A photo ID",
        "Your lease, rent receipts and letters from your landlord",
        "Your court date, if you have one",
      ],
      es: [
        "Cualquier papel de la corte que recibió, o la postal de la corte",
        "Una identificación con foto",
        "Su contrato de alquiler, recibos de renta y cartas de su casero",
        "Su fecha de corte, si tiene una",
      ],
    },
    sources: [
      { label: "NY Courts: Answering a case in Housing Court", url: "https://www.nycourts.gov/courtsnychousing/answering.shtml" },
      { label: "NY Courts: Tenant's guide to Housing Court", url: "https://nycourts.gov/courtsnychousing/pdfs/tenantsguide.pdf" },
    ],
  },
  benefits: {
    items: {
      en: [
        "The whole notice you got about your benefits, front and back",
        "The date on the notice: you can ask for a Fair Hearing within 60 days for cash assistance or Medicaid, and 90 days for SNAP",
        "Your case number (it's on the notice)",
        "Papers that show your side, like pay stubs or other letters from HRA",
      ],
      es: [
        "El aviso completo que recibió sobre sus beneficios, por ambos lados",
        "La fecha del aviso: puede pedir una Audiencia Imparcial dentro de 60 días para asistencia en efectivo o Medicaid, y 90 días para SNAP",
        "Su número de caso (está en el aviso)",
        "Papeles que apoyen su versión, como talones de pago u otras cartas de HRA",
      ],
    },
    sources: [
      { label: "NY OTDA: Fair Hearings FAQ", url: "https://otda.ny.gov/hearings/faq.asp" },
      { label: "NY OTDA: Notice of Fair Hearing", url: "https://www.otda.ny.gov/hearings/forms/457.pdf" },
    ],
  },
  work: {
    items: {
      en: [
        "Pay stubs, checks or bank deposit records",
        "Your own notes of the days and hours you worked",
        "Texts or messages with your employer",
        "Your employer's name and address",
      ],
      es: [
        "Talones de pago, cheques o registros de depósitos bancarios",
        "Sus propias notas de los días y horas que trabajó",
        "Textos o mensajes con su empleador",
        "El nombre y la dirección de su empleador",
      ],
    },
    sources: [
      { label: "NY Department of Labor: Unpaid wages claim (LS 223)", url: "https://forms.labor.ny.gov/WP/LS223.2.pdf" },
      { label: "NYC Comptroller: Workers' rights complaint", url: "https://comptroller.nyc.gov/services/for-the-public/workers-rights/file-a-complaint" },
    ],
  },
  debt: {
    items: {
      en: [
        "The summons and complaint, if you were sued (it may say \"Consumer Credit Transaction\" at the top)",
        "The date you got the papers. There is a deadline to answer, so don't wait",
        "Letters from the debt collector",
        "Your own records of payments",
      ],
      es: [
        "La citación y la demanda, si le demandaron (puede decir \"Consumer Credit Transaction\" arriba)",
        "La fecha en que recibió los papeles. Hay un plazo para responder, así que no espere",
        "Cartas del cobrador de deudas",
        "Sus propios registros de pagos",
      ],
    },
    sources: [
      { label: "NY Courts: You got a summons in a consumer debt case", url: "https://www.nycourts.gov/help/problems-money/you-got-summons-consumer-debt-case" },
      { label: "NY Courts: Answering a consumer debt case", url: "https://www.nycourts.gov/help/problems-money/answering-consumer-debt-case" },
    ],
  },
  immigration: {
    items: {
      en: [
        "Every paper you've received about your immigration case, including your \"A number\" if you have one",
        "Passports and any IDs",
        "Proof of status, like a green card, visa, work permit or receipt notices",
        "Only a lawyer or a BIA-accredited representative can give immigration legal advice. Avoid \"notarios\"",
      ],
      es: [
        "Todos los papeles que ha recibido sobre su caso de inmigración, incluido su \"número A\" si tiene uno",
        "Pasaportes y cualquier identificación",
        "Prueba de estatus, como tarjeta de residencia, visa, permiso de trabajo o avisos de recibo",
        "Solo un abogado o un representante acreditado por la BIA puede dar consejo legal de inmigración. Evite a los \"notarios\"",
      ],
    },
    sources: [
      { label: "NYC: Legal assistance, what to bring", url: "https://www.nyc.gov/site/asylumseekers/resources/legal-assistance.page" },
      { label: "NYC MOIA: Know your rights", url: "https://www.nyc.gov/knowyourrights" },
      { label: "NYC MOIA: Avoid immigration fraud", url: "https://www.nyc.gov/site/immigrants/legal-resources/avoid-immigration-services-fraud.page" },
    ],
  },
};
