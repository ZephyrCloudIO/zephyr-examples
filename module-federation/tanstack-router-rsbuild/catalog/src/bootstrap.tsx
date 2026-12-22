import { createHashHistory } from '@tanstack/react-router';
import { mount } from '../../shared/mount';
import { createStoreRouter } from '../../shared/router';
import ProductList from './ProductList';
import ProductDetail from './ProductDetail';
import Checkout from '../../checkout/src/Checkout';

// Standalone preview uses local modules and hash links, even on a static CDN.
mount(createStoreRouter({ ProductList, ProductDetail, Checkout }, createHashHistory()));
