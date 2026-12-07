import { useAuthStore } from "../../store/useAuthStore";

class SupabaseQueryBuilder {
  private table: string;
  private method: string = "GET";
  private filters: { [key: string]: any } = {};
  private bodyData: any = null;
  private selectFields: string = "*";
  private orderField: string = "";
  private orderAsc: boolean = true;
  private limitVal: number = 0;

  constructor(table: string) {
    this.table = table;
  }

  select(fields = "*") {
    this.method = "GET";
    this.selectFields = fields;
    return this;
  }

  insert(data: any) {
    this.method = "POST";
    this.bodyData = data;
    return this;
  }

  update(data: any) {
    this.method = "PUT";
    this.bodyData = data;
    return this;
  }

  delete() {
    this.method = "DELETE";
    return this;
  }

  eq(column: string, value: any) {
    this.filters[column] = value;
    return this;
  }

  ilike(column: string, value: any) {
    this.filters[column + "_ilike"] = value;
    return this;
  }

  gte(column: string, value: any) {
    this.filters[column + "_gte"] = value;
    return this;
  }

  lt(column: string, value: any) {
    this.filters[column + "_lt"] = value;
    return this;
  }

  or(filtersStr: string) {
    this.filters["_or"] = filtersStr;
    return this;
  }

  in(column: string, values: any[]) {
    this.filters[column + "_in"] = values;
    return this;
  }

  order(column: string, { ascending = true } = {}) {
    this.orderField = column;
    this.orderAsc = ascending;
    return this;
  }

  limit(val: number) {
    this.limitVal = val;
    return this;
  }

  // Chaining .then() makes this builder "awaitable" (a Thenable object)
  async then(onfulfilled?: (value: any) => any) {
    try {
      const session = useAuthStore.getState().session;
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_BACKEND_URL}/db/query`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.access_token}`,
          },
          body: JSON.stringify({
            table: this.table,
            method: this.method,
            filters: this.filters,
            data: this.bodyData,
            select: this.selectFields,
            order: this.orderField
              ? { column: this.orderField, ascending: this.orderAsc }
              : null,
            limit: this.limitVal,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Database query failed");
      }

      const val = { data: result, error: null };
      return onfulfilled ? onfulfilled(val) : val;
    } catch (e: any) {
      console.error(`Mock Supabase error on table ${this.table}:`, e.message);
      const val = { data: null, error: { message: e.message } };
      return onfulfilled ? onfulfilled(val) : val;
    }
  }

  async maybeSingle() {
    const res = await this;
    return {
      data: Array.isArray(res.data) ? res.data[0] || null : res.data,
      error: res.error,
    };
  }

  async single() {
    const res = await this;
    return {
      data: Array.isArray(res.data) ? res.data[0] || null : res.data,
      error: res.error,
    };
  }
}

export const supabase = {
  from: (table: string) => new SupabaseQueryBuilder(table),
  auth: {
    getUser: async () => {
      const user = useAuthStore.getState().user;
      return { data: { user }, error: null };
    },
    getSession: async () => {
      const session = useAuthStore.getState().session;
      return { data: { session }, error: null };
    },
    updateUser: async ({ password }: any) => {
      try {
        const session = useAuthStore.getState().session;
        const response = await fetch(
          `${process.env.EXPO_PUBLIC_BACKEND_URL}/auth/update-password`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session?.access_token}`,
            },
            body: JSON.stringify({ password }),
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Password update failed");
        }

        return { data: result, error: null };
      } catch (e: any) {
        return { data: null, error: { message: e.message } };
      }
    },
  },
};
