import prisma from "../config/prisma.js";

// Create customer along with guarantors
export const createCustomer = async (customerData, userId) => {
  // Separate guarantors from customer fields
  const { guarantees, ...customerFields } = customerData;

  return await prisma.customer.create({
    data: {
      ...customerFields,

      // Connect customer to the logged-in staff
      createdBy: {
        connect: {
          id: userId,
        },
      },

      // Create guarantors inside the same operation
      guarantees: {
        create: (guarantees || []).map((guarantor) => ({
          name: guarantor.name,
          phone: guarantor.phone,
          address: guarantor.address || null,
          relation: guarantor.relation || null,
        })),
      },
    },

    // Return customer along with created guarantors
    include: {
      guarantees: true,
    },
  });
};

// Get customers created by the logged-in staff member
// Get all customers belonging to a staff member

// Get customers created by the logged-in staff member
// Supports server-side pagination

// Get customers created by the logged-in staff member
// Supports server-side pagination and search
export const getCustomersByStaffId = async (
  userId,
  page = 1,
  limit = 10,
  search = "",
) => {
  const skip = (page - 1) * limit;

  // Base condition: only customers belonging to this staff member
  // and customers that are not deleted
  const where = {
    createdById: userId,
    isDeleted: false,

    // Apply search only when search text is provided
    ...(search.trim() && {
      OR: [
        {
          name: {
            contains: search.trim(),
          },
        },
        {
          phone: {
            contains: search.trim(),
          },
        },
        {
          serialNo: {
            contains: search.trim(),
          },
        },
      ],
    }),
  };

  // Fetch matching customers and count simultaneously
  const [customers, totalRecords] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip,
      take: limit,

      select: {
        id: true,
        serialNo: true,
        name: true,
        phone: true,
        alternatePhone: true,
        aadharNumber: true,
        address: true,
        collectionDay: true,
        createdAt: true,
        updatedAt: true,

        guarantees: {
          select: {
            id: true,
            name: true,
            phone: true,
            address: true,
            relation: true,
          },
        },

        loans: {
          orderBy: {
            createdAt: "desc",
          },

          select: {
            id: true,
            loanNo: true,
            principalAmount: true,
            upfrontInterestAmount: true,
            disbursedAmount: true,
            durationWeeks: true,
            weeklyAmount: true,
            startDate: true,
            endDate: true,
            status: true,
            createdAt: true,

            payments: {
              select: {
                amountPaid: true,
                paymentDate: true,
                paymentMode: true,
              },
              orderBy: {
                paymentDate: "desc",
              },
            },
          },
        },
      },

      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),

    // Count only matching customers, not the entire database
    prisma.customer.count({
      where,
    }),
  ]);

  return {
    customers,
    totalRecords,
    currentPage: page,
    pageSize: limit,
    totalPages: Math.ceil(totalRecords / limit),
  };
};

// Update customer and selectively manage guarantors
export const updateCustomerById = async (customerId, customerData, userId) => {
  // Separate guarantors from customer fields
  const { guarantees, ...customerFields } = customerData;

  return await prisma.$transaction(async (tx) => {
    // $transaction as a safety mechanism that makes multiple database operations behave like one single operation.
    // 1. Find customer and existing guarantors
    const existingCustomer = await tx.customer.findFirst({
      where: {
        id: customerId,
        createdById: userId,
      },
      include: {
        guarantees: true,
      },
    });

    if (!existingCustomer) {
      throw new Error("Customer not found or unauthorized.");
    }

    // 2. Update customer details
    await tx.customer.update({
      where: {
        id: customerId,
      },
      data: customerFields,
    });

    // 3. Manage guarantors only if guarantees was sent
    if (guarantees !== undefined) {
      const existingGuarantees = existingCustomer.guarantees;

      // IDs of existing guarantors
      const existingIds = existingGuarantees.map((guarantor) => guarantor.id);

      // IDs of guarantors sent from frontend
      const incomingIds = guarantees
        .filter(
          (guarantor) => guarantor.id !== undefined && guarantor.id !== null,
        )
        .map((guarantor) => guarantor.id);

      // 4. Identify guarantors that were removed
      const deletedIds = existingIds.filter((id) => !incomingIds.includes(id));

      // Delete only removed guarantors
      if (deletedIds.length > 0) {
        await tx.guarantee.deleteMany({
          where: {
            id: {
              in: deletedIds,
            },
            customerId: customerId,
          },
        });
      }

      // 5. Update existing guarantors or create new ones
      for (const guarantor of guarantees) {
        if (guarantor.id) {
          // Update existing guarantor
          // Verify the ID belongs to this customer
          if (!existingIds.includes(guarantor.id)) {
            throw new Error("Invalid guarantor ID.");
          }

          await tx.guarantee.update({
            where: {
              id: guarantor.id,
            },
            data: {
              name: guarantor.name,
              phone: guarantor.phone,
              address: guarantor.address || null,
              relation: guarantor.relation || null,
            },
          });
        } else {
          // Create a new guarantor
          await tx.guarantee.create({
            data: {
              name: guarantor.name,
              phone: guarantor.phone,
              address: guarantor.address || null,
              relation: guarantor.relation || null,
              customerId: customerId,
            },
          });
        }
      }
    }

    // 6. Return updated customer with guarantors
    return await tx.customer.findUnique({
      where: {
        id: customerId,
      },
      include: {
        guarantees: true,
      },
    });
  });
};

// Soft delete customer
export const softDeleteCustomerById = async (customerId, userId) => {
  const result = await prisma.customer.updateMany({
    where: {
      id: customerId,
      createdById: userId,
      isDeleted: false,
    },
    data: {
      isDeleted: true,
      deletedAt: new Date(),
    },
  });

  // Check whether a customer was actually updated
  if (result.count === 0) {
    throw new Error("Customer not found or already deleted.");
  }

  // Return the updated customer
  return await prisma.customer.findUnique({
    where: {
      id: customerId,
    },
  });
};
