const API_URL = 'http://localhost:8080/api';


async function fetchAPI(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    if (!response.ok) {
        throw new Error(`Error en la petición: ${response.statusText}`);
    }


    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") !== -1) {
        return response.json();
    }
    return null;
}


export const TransactionService = {

    getByUserId: (userId: number) => {
        return fetchAPI(`/transacciones/users/${userId}`);
    },
    updateTransaction: (id: number, transactionData: any) => {
        return fetchAPI(`/transacciones/${id}`, {
            method: 'PUT',
            body: JSON.stringify(transactionData)
        });
    },

    createTransaction: (data: any) => {
        return fetchAPI(`/transacciones`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
};


export const UserService = {
    getUser: (userId: number) => {
        return fetchAPI(`/usuarios/${userId}`);
    },
    login: (credenciales: any) => {
        return fetchAPI(`/usuarios/login`, {
            method: 'POST',
            body: JSON.stringify(credenciales)
        });
    },
    checkSetupStatus: () => {
        return fetchAPI(`/usuarios/setup-status`);
    },
    register: (datosUsuario: any) => {
        return fetchAPI(`/usuarios`, {
            method: 'POST',
            body: JSON.stringify(datosUsuario)
        });
    }
};


export const CategoryService = {
    getByUserId: (userId: number) => {
        return fetchAPI(`/categorias/users/${userId}`);
    },
    createCategory: (data: any) => {
        return fetchAPI(`/categorias`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    updateCategory: (id: number, data: any) => {
        return fetchAPI(`/categorias/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    deleteCategory: (id: number) => {
        return fetchAPI(`/categorias/${id}`, {
            method: 'DELETE'
        });
    }
};
