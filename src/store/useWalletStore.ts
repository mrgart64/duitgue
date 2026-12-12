import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type PaymentMethod = "QRIS" | "cash" | "transfer";
export type TransactionType = "income" | "outcome";
export type TransactionCategory =
	| "income"
	| "food"
	| "transportation"
	| "tool"
	| "etc";

export interface WalletRecord {
	id: string;
	name: string;
	type: TransactionType;
	category: TransactionCategory;
	amount: number;
	method: PaymentMethod;
	datetime: string;
}

export interface Wallet {
	name: string;
	records: WalletRecord[];
}

export interface WalletStateData {
	selected_wallet: string;
	wallets: Record<string, Wallet>;
}

interface WalletStore extends WalletStateData {
	_hasHydrated: boolean;
	setHasHydrated: (hydrated: boolean) => void;
	selectWallet: (walletId: string) => void;
	addWallet: (
		walletId: string,
		name: string,
		initialBalance?: number,
		method?: PaymentMethod
	) => void;
	addRecord: (
		walletId: string,
		record: Omit<WalletRecord, "id" | "datetime"> & {
			id?: string;
			datetime?: string;
		}
	) => void;
	updateRecord: (
		walletId: string,
		recordId: string,
		patch: Partial<Omit<WalletRecord, "id">>
	) => void;
	updateRecordMethod: (
		walletId: string,
		recordId: string,
		method: PaymentMethod
	) => void;
	deleteRecord: (walletId: string, recordId: string) => void;
	resetToInitialData: () => void;
	renameWallet: (walletId: string, newName: string) => void;
	deleteWallet: (walletId: string) => void;
	importWalletsAppend: (incomingWallets: Record<string, Wallet>) => void;
}

export const INITIAL_WALLET_DATA: WalletStateData = {
	selected_wallet: "",
	wallets: {}
};

export const useWalletStore = create<WalletStore>()(
	persist(
		(set) => ({
			...INITIAL_WALLET_DATA,
			_hasHydrated: false,
			setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),

			selectWallet: (walletId) =>
				set((state) =>
					state.wallets[walletId]
						? { selected_wallet: walletId }
						: state
				),

			addWallet: (
				walletId,
				name,
				initialBalance = 0,
				method = "transfer"
			) =>
				set((state) => {
					if (state.wallets[walletId]) return state;

					const records: WalletRecord[] =
						initialBalance > 0
							? [
									{
										id: crypto.randomUUID(),
										name: "Setoran Awal Wallet",
										type: "income",
										category: "income",
										amount: initialBalance,
										method,
										datetime: new Date().toISOString()
									}
								]
							: [];

					return {
						selected_wallet: walletId,
						wallets: {
							...state.wallets,
							[walletId]: {
								name,
								records
							}
						}
					};
				}),

			addRecord: (walletId, record) =>
				set((state) => {
					const wallet = state.wallets[walletId];
					if (!wallet) return state;

					const newRecord: WalletRecord = {
						...record,
						id: record.id ?? crypto.randomUUID(),
						datetime: record.datetime ?? new Date().toISOString()
					};

					return {
						wallets: {
							...state.wallets,
							[walletId]: {
								...wallet,
								records: [newRecord, ...wallet.records]
							}
						}
					};
				}),

			updateRecord: (walletId, recordId, patch) =>
				set((state) => {
					const wallet = state.wallets[walletId];
					if (!wallet) return state;

					return {
						wallets: {
							...state.wallets,
							[walletId]: {
								...wallet,
								records: wallet.records.map((item) =>
									item.id === recordId
										? {
												...item,
												...patch,
												id: item.id
											}
										: item
								)
							}
						}
					};
				}),

			updateRecordMethod: (walletId, recordId, method) =>
				set((state) => {
					const wallet = state.wallets[walletId];
					if (!wallet) return state;

					return {
						wallets: {
							...state.wallets,
							[walletId]: {
								...wallet,
								records: wallet.records.map((item) =>
									item.id === recordId
										? { ...item, method }
										: item
								)
							}
						}
					};
				}),

			deleteRecord: (walletId, recordId) =>
				set((state) => {
					const wallet = state.wallets[walletId];
					if (!wallet) return state;

					return {
						wallets: {
							...state.wallets,
							[walletId]: {
								...wallet,
								records: wallet.records.filter(
									(item) => item.id !== recordId
								)
							}
						}
					};
				}),

			resetToInitialData: () =>
				set((state) => ({
					...INITIAL_WALLET_DATA,
					_hasHydrated: state._hasHydrated
				})),

			renameWallet: (walletId, newName) =>
				set((state) => {
					const wallet = state.wallets[walletId];
					const trimmed = newName.trim();
					if (!wallet || !trimmed) return state;

					return {
						wallets: {
							...state.wallets,
							[walletId]: {
								...wallet,
								name: trimmed
							}
						}
					};
				}),

			deleteWallet: (walletId) =>
				set((state) => {
					const remainingEntries = Object.entries(
						state.wallets
					).filter(([id]) => id !== walletId);
					const nextWallets = Object.fromEntries(remainingEntries);
					const nextSelected =
						state.selected_wallet === walletId
							? (remainingEntries[0]?.[0] ?? "")
							: state.selected_wallet;

					return {
						wallets: nextWallets,
						selected_wallet: nextSelected
					};
				}),

			importWalletsAppend: (incomingWallets) =>
				set((state) => {
					const nextWallets: Record<string, Wallet> = {
						...state.wallets
					};
					let firstAddedId: string | null = null;

					for (const [rawId, wallet] of Object.entries(
						incomingWallets
					)) {
						if (!wallet || typeof wallet.name !== "string")
							continue;

						const targetId = nextWallets[rawId]
							? crypto.randomUUID()
							: rawId;
						const safeRecords = Array.isArray(wallet.records)
							? wallet.records.map((rec) => ({
									...rec,
									id: rec.id || crypto.randomUUID()
								}))
							: [];

						nextWallets[targetId] = {
							name: nextWallets[rawId]
								? `${wallet.name} (Import)`
								: wallet.name,
							records: safeRecords
						};

						if (!firstAddedId) {
							firstAddedId = targetId;
						}
					}

					return {
						wallets: nextWallets,
						selected_wallet:
							state.selected_wallet || firstAddedId || ""
					};
				})
		}),
		{
			name: "duitgue-wallet-storage",
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({
				selected_wallet: state.selected_wallet,
				wallets: state.wallets
			}),
			onRehydrateStorage: () => (state) => {
				state?.setHasHydrated(true);
			}
		}
	)
);
