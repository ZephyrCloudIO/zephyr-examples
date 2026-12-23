import type { FC } from 'react'

interface MyButtonProps {
  type?: 'primary'
}

export const MyButton: FC<MyButtonProps> = ({ type }) => {
  return <button className="my-button">my button: type {type}</button>
}
