/**
 * Operations API routes
 * GET  ?resource=dormitories|vehicles|routes|books|loans|assets|maintenance
 * POST : create a resource (body includes `resource` + payload)
 * PATCH /api/operations/maintenance/[id] -> resolve (via separate route)
 */
import { NextRequest, NextResponse } from "next/server";
import {
  getBoardingDormitories,
  addBoardingDormitory,
  getTransportVehicles,
  addTransportVehicle,
  getTransportRoutes,
  addTransportRoute,
  getLibraryBooks,
  addLibraryBook,
  getLibraryLoans,
  addLibraryLoan,
  getAssets,
  addAsset,
  getMaintenanceRequests,
  addMaintenanceRequest,
  getStats,
} from "@/services/operationsService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

type Resource =
  | "dormitories"
  | "vehicles"
  | "routes"
  | "books"
  | "loans"
  | "assets"
  | "maintenance"
  | "stats";

function resourceOf(req: NextRequest): Resource | null {
  const r = req.nextUrl.searchParams.get("resource") as Resource | null;
  return ["dormitories", "vehicles", "routes", "books", "loans", "assets", "maintenance", "stats"].includes(r ?? "")
    ? (r as Resource)
    : null;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const resource = resourceOf(req);

    switch (resource) {
      case "dormitories":
        return NextResponse.json({ dormitories: await getBoardingDormitories(organizationId) });
      case "vehicles":
        return NextResponse.json({ vehicles: await getTransportVehicles(organizationId) });
      case "routes":
        return NextResponse.json({ routes: await getTransportRoutes(organizationId) });
      case "books":
        return NextResponse.json({ books: await getLibraryBooks(organizationId) });
      case "loans":
        return NextResponse.json({ loans: await getLibraryLoans(organizationId) });
      case "assets":
        return NextResponse.json({ assets: await getAssets(organizationId) });
      case "maintenance":
        return NextResponse.json({
          maintenance: await getMaintenanceRequests(organizationId),
        });
      case "stats":
        return NextResponse.json({ stats: await getStats(organizationId) });
      default:
        return NextResponse.json(
          { error: "resource is required (dormitories|vehicles|routes|books|loans|assets|maintenance|stats)" },
          { status: 400 },
        );
    }
  } catch (error) {
    console.error("GET /api/operations failed:", error);
    return NextResponse.json({ error: "Failed to fetch operations data" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { resource } = body as { resource?: string };

    switch (resource) {
      case "dormitories": {
        const { name, gender, capacity, wardenName, wardenPhone } = body as {
          name?: string;
          gender?: "Male" | "Female" | "Mixed";
          capacity?: number;
          wardenName?: string | null;
          wardenPhone?: string | null;
        };
        if (!name) {
          return NextResponse.json({ error: "name is required" }, { status: 400 });
        }
        const dorm = await addBoardingDormitory(organizationId, {
          name,
          gender,
          capacity,
          wardenName,
          wardenPhone,
        });
        return NextResponse.json({ dormitory: dorm }, { status: 201 });
      }
      case "vehicles": {
        const { registrationNumber, vehicleType, capacity, driverName, driverPhone, status } =
          body as {
            registrationNumber?: string;
            vehicleType?: "Bus" | "Van" | "Minibus";
            capacity?: number;
            driverName?: string | null;
            driverPhone?: string | null;
            status?: "Active" | "Inactive" | "Maintenance";
          };
        if (!registrationNumber) {
          return NextResponse.json({ error: "registrationNumber is required" }, { status: 400 });
        }
        const vehicle = await addTransportVehicle(organizationId, {
          registrationNumber,
          vehicleType,
          capacity,
          driverName,
          driverPhone,
          status,
        });
        return NextResponse.json({ vehicle }, { status: 201 });
      }
      case "routes": {
        const { name, vehicleId, routePath, stops, active } = body as {
          name?: string;
          vehicleId?: string | null;
          routePath?: string;
          stops?: string[];
          active?: boolean;
        };
        if (!name) {
          return NextResponse.json({ error: "name is required" }, { status: 400 });
        }
        const route = await addTransportRoute(organizationId, {
          name,
          vehicleId,
          routePath,
          stops,
          active,
        });
        return NextResponse.json({ route }, { status: 201 });
      }
      case "books": {
        const { title, author, isbn, category, totalCopies, availableCopies, status } =
          body as {
            title?: string;
            author?: string | null;
            isbn?: string | null;
            category?: string | null;
            totalCopies?: number;
            availableCopies?: number;
            status?: "Available" | "On Loan" | "Lost" | "Damaged";
          };
        if (!title) {
          return NextResponse.json({ error: "title is required" }, { status: 400 });
        }
        const book = await addLibraryBook(organizationId, {
          title,
          author,
          isbn,
          category,
          totalCopies,
          availableCopies,
          status,
        });
        return NextResponse.json({ book }, { status: 201 });
      }
      case "loans": {
        const { bookId, studentId, dueAt } = body as {
          bookId?: string;
          studentId?: string;
          dueAt?: string | null;
        };
        if (!bookId || !studentId) {
          return NextResponse.json({ error: "bookId and studentId are required" }, { status: 400 });
        }
        const loan = await addLibraryLoan(organizationId, { bookId, studentId, dueAt });
        return NextResponse.json({ loan }, { status: 201 });
      }
      case "assets": {
        const { name, category, serialNumber, purchaseDate, cost, status, location, assignedTo } =
          body as {
            name?: string;
            category?: string | null;
            serialNumber?: string | null;
            purchaseDate?: string | null;
            cost?: number | null;
            status?: "In Use" | "Maintenance" | "Retired" | "Lost";
            location?: string | null;
            assignedTo?: string | null;
          };
        if (!name) {
          return NextResponse.json({ error: "name is required" }, { status: 400 });
        }
        const asset = await addAsset(organizationId, {
          name,
          category,
          serialNumber,
          purchaseDate,
          cost,
          status,
          location,
          assignedTo,
        });
        return NextResponse.json({ asset }, { status: 201 });
      }
      case "maintenance": {
        const { title, description, assetId, roomId, requestedBy, status, priority, assignedTo } =
          body as {
            title?: string;
            description?: string | null;
            assetId?: string | null;
            roomId?: string | null;
            requestedBy?: string | null;
            status?: "Open" | "In Progress" | "Resolved" | "Cancelled";
            priority?: "Low" | "Medium" | "High" | "Urgent";
            assignedTo?: string | null;
          };
        if (!title) {
          return NextResponse.json({ error: "title is required" }, { status: 400 });
        }
        const request = await addMaintenanceRequest(organizationId, {
          title,
          description,
          assetId,
          roomId,
          requestedBy,
          status,
          priority,
          assignedTo,
        });
        return NextResponse.json({ maintenance: request }, { status: 201 });
      }
      default:
        return NextResponse.json(
          { error: "resource is required (dormitories|vehicles|routes|books|loans|assets|maintenance)" },
          { status: 400 },
        );
    }
  } catch (error) {
    console.error("POST /api/operations failed:", error);
    return NextResponse.json({ error: "Failed to create operations resource" }, { status: 500 });
  }
}
