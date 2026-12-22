declare module 'catalog/ProductList' {
  export default function ProductList(): React.JSX.Element;
}

declare module 'catalog/ProductDetail' {
  export default function ProductDetail(
    props: import('../../shared/contracts').DetailProps
  ): React.JSX.Element;
}

declare module 'checkout/Checkout' {
  export default function Checkout(
    props: import('../../shared/contracts').CheckoutProps
  ): React.JSX.Element;
}
